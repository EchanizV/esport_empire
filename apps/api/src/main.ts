import { RELEASE_VERSION } from '../../../packages/engine/release-version';
import { allowedLocalRequest, safeObject, validActionEnvelope } from './local-security';
import { applyBiographies } from '../../../packages/engine/biography';
import { realClubs, additionalRealActivities, realDataEdition } from '../../../packages/engine/real-data';
import { statuses } from '../../../packages/engine/career-options';
import 'reflect-metadata';
import {
    Controller,
    Get,
    Post,
    Delete,
    Body,
    Param,
    Module,
    BadRequestException,
    NotFoundException,
    ConflictException
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PrismaClient, Prisma } from '@prisma/client';
import {
    createCareer,
    apply,
    disciplines,
    enabledDisciplines,
    isEnabledGame,
    clubs,
    rooms,
    State,
    migrate,
    recruitmentReport
} from '../../../packages/engine/engine';
import { countries, leagues } from '../../../packages/engine/ecosystem';
import { join } from 'node:path';
import express from 'express';
const portfolio = process.env.RENDER_EXTERNAL_HOSTNAME === 'esport-empire.onrender.com';
const db = new PrismaClient();
async function hydrate(s: State) {
    if (s.recruitment?.planning) s.recruitment.planning.enabled = true;
    const rows = await db.realPlayerBiography.findMany();
    return applyBiographies(s, rows.map(r => ({ ...r, verifiedAt: r.verifiedAt.toISOString() })));
}
function execute<T>(f: () => T): T {
    try {
        return f();
    } catch (e) {
        throw new BadRequestException(e instanceof Error ? e.message : 'Action invalide');
    }
}
@Controller('api')
class Api {
    @Get('version') version() {
        return { version: RELEASE_VERSION, socialPublishing: 'daily-all' };
    }
    @Get('catalog') async catalog() {
        return {
            releaseVersion: RELEASE_VERSION,
            portfolio,
            leagueMedia: portfolio ? [] : await db.realLeagueMedia.findMany(),
            disciplines: enabledDisciplines,
            legacyDisciplines: disciplines.filter(g => !isEnabledGame(g.id)),
            clubs,
            rooms,
            countries,
            leagues,
            realClubs,
            additionalRealActivities,
            realDataEdition,
            statuses
        };
    }
    @Get('careers') async list() {
        return (await db.career.findMany({ orderBy: { updatedAt: 'desc' } })).map(c => ({ id: c.id, updatedAt: c.updatedAt, version: c.version, name: (c.state as unknown as State).name, day: (c.state as unknown as State).day }));
    }
    @Post('careers/:id/copy') async copy(@Param('id') id: string, @Body() body: any) {
        if (!safeObject(body) || !Number.isInteger(body.version)) throw new BadRequestException('Version requise');
        const source = await db.career.findUnique({ where: { id } });
        if (!source) throw new NotFoundException();
        if (source.version !== body.version) throw new ConflictException('Partie modifiée. Actualisez la liste avant de copier.');
        return db.career.create({
            data: { state: source.state as Prisma.InputJsonValue },
            select: { id: true }
        });
    }
    @Delete('careers/:id') async remove(@Param('id') id: string) {
        const r = await db.career.deleteMany({ where: { id } });
        if (!r.count) throw new NotFoundException();
        return { deleted: true };
    }
    @Post('careers') async create(@Body() body: any) {
        if (!safeObject(body)) throw new BadRequestException('Corps de requête invalide');
        return db.career.create({
            data: {
                state: await hydrate(execute(() => {
                    if ((body.mode === 'real' || body.mode === 'existing' || body.role === 'director') && body.contractSigned !== true) throw Error('Vous devez signer le contrat de dirigeant avant de prendre vos fonctions.');
                    return createCareer({ ...body, preseason: body.preseason !== false });
                })) as unknown as Prisma.InputJsonValue
            }
        });
    }
    @Get('careers/:id') async get(@Param('id') id: string) {
        const c = await db.career.findUnique({ where: { id } });
        if (!c) throw new NotFoundException();
        return { ...c, state: await hydrate(migrate(c.state as unknown as State)) };
    }
    @Post('careers/:id/interest') async interest(@Param('id') id: string, @Body() body: any) {
        if (!safeObject(body)) throw new BadRequestException('Corps de requête invalide');
        const c = await this.get(id);
        const p = c.state.players.find(p => p.id === body.id);
        if (!p) throw new NotFoundException();
        return execute(() => recruitmentReport(c.state, p, body));
    }
    @Post('careers/:id/actions') async action(@Param('id') id: string, @Body() body: any) {
        if (!validActionEnvelope(body)) throw new BadRequestException('Action ou version invalide');
        const c = await this.get(id);
        if (body.version !== c.version) throw new ConflictException('Sauvegarde modifiée : rechargez la partie');
        const state = await hydrate(execute(() => apply(c.state as unknown as State, body.action)));
        const r = await db.career.updateMany({ where: { id, version: c.version }, data: { state: state as unknown as Prisma.InputJsonValue, version: { increment: 1 } } });
        if (!r.count) throw new ConflictException('Sauvegarde modifiée');
        return { id, state, version: c.version + 1 };
    }
}
@Module({ controllers: [Api] }) class AppModule {}
async function bootstrap() {
    if (portfolio) {
        // Never register the private Nest controllers on the public demo.
        const demo = express();
        demo.disable('x-powered-by');
        demo.use((_req, res, next) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
            res.setHeader('X-Frame-Options', 'DENY');
            res.setHeader('Referrer-Policy', 'no-referrer');
            res.setHeader('Cache-Control', 'no-store');
            next();
        });
        const api = new Api();
        demo.get('/api/catalog', async (_req, res) => { res.json(await api.catalog()); });
        demo.get('/api/version', (_req, res) => { res.json(api.version()); });
        demo.use(express.static(join(process.cwd(), 'dist/web/browser')));
        demo.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
        return;
    }
    await db.$connect();
    const app = await NestFactory.create(AppModule, { bodyParser: false });
    app.getHttpAdapter().getInstance().disable('x-powered-by');
    app.getHttpAdapter().getInstance().set('env', 'production');
    app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('Referrer-Policy', 'no-referrer');
        if (!allowedLocalRequest(req.get('host'), req.get('origin'), req.get('sec-fetch-site'))) return res.status(403).json({ message: 'Accès local uniquement' });
        if (/^\/api(?:\/|$)/i.test(req.path)) {
            res.setHeader('Cache-Control', 'no-store');
            if (req.method === 'POST' && !req.is('application/json')) return res.status(415).json({ message: 'JSON requis' });
        }
        next();
    });
    app.use(express.json({ limit: '256kb' }));
    app.use(express.static(join(process.cwd(), 'dist/web/browser'), {
        setHeaders(res, file) {
            if (/\.html$/i.test(file)) res.setHeader('Cache-Control', 'no-store');
        }
    }));
    await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
}
bootstrap().catch(e => {
    console.error(e);
    process.exit(1);
});
