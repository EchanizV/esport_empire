import { browserCareer } from './browser-careers';
import { motives } from '../../../packages/engine/market-decisions';
import { DeadlinesComponent } from './ui/deadlines.component';
import { advanceReport, deadlines } from '../../../packages/engine/deadlines';
import { playerAudience, eventCatalog, eventQuote, ambassadorRequirement, ambassadorConflict } from '../../../packages/engine/fan-experience';
import { manufacturingPackages, type ManufacturingPackage } from '../../../packages/engine/commercial-growth';
import { clubTransferOffers } from './ui/transfer-offers';
import { merchandiseCatalog, merchandiseQuote } from '../../../packages/engine/merchandising';
import { sponsorRequiredFans, sponsorAudienceReason, sponsorBudget, type Sponsor, type SponsorTier } from '../../../packages/engine/treasury';
import {
    approaches,
    weeklyPlans,
    calendarProfile,
    daysToSplit,
    savedWeek,
    currentLive,
    liveOpponents,
    type Approach,
    type WeeklyPlan
} from '../../../packages/engine/next-generation';
import { organizationForTeam } from '../../../packages/engine/organization-catalog';
import { RELEASE_VERSION } from '../../../packages/engine/release-version';
import { widgets, visibleWidgets, mediaStories, synergyRows, type Widget, type Schedule } from '../../../packages/engine/club-experience';
import { recruitmentCalendar } from '../../../packages/engine/recruitment-planning';
import { careerDate } from '../../../packages/engine/biography';
import { recruitmentWorkspace, visibleCampaigns, type RecruitmentView } from './ui/recruitment-workspace';
import { toggleProjectSelection } from './ui/project-selection';
import { actionCounts, financeActionCounts, pendingApplicants } from './ui/action-counts';
import { groupEligible, groupOpponents } from '../../../packages/engine/group-trials';
import { projectOptions, projectCost, type ProjectTerms, type ProjectKey } from '../../../packages/engine/project-terms';
import {
    customCandidates,
    customCompetitions,
    customTable,
    customFixtures,
    customRounds,
    customFormat,
    type CustomFormat,
    type CustomCompetition
} from '../../../packages/engine/custom-competitions';
import { matchAnalysis } from '../../../packages/engine/match-analysis';
import { providerImage } from '../../../packages/engine/real-media';
import { BrandComponent } from './ui/brand.component';
import { NavigationComponent } from './ui/navigation.component';
import { ReplayMapComponent } from './ui/replay-map.component';
import { appearanceOptions, appearancePalette, readAppearance, type Appearance } from './ui/theme';
import { dialogue, contractOffer, clauseFor, youthLeague, youthTable, relationScore, reputation, type Terms } from '../../../packages/engine/advanced';
import { agencyThread, squadLevel, type SquadLevel } from '../../../packages/engine/club-life';
import type { Bid } from '../../../packages/engine/world';
import { publicAge } from '../../../packages/engine/biography';
import { competitionSchedule, competitionTable } from '../../../packages/engine/competition-view';
import { gameModel } from '../../../packages/engine/game-model';
import { replayFrame } from '../../../packages/engine/replay';
import { lockerView, personalityTraits } from '../../../packages/engine/locker-room';
import { playerProfile, playerIdentity } from '../../../packages/engine/player-profile';
import { agencyAvailable, type AgencyRequest } from '../../../packages/engine/transfer-market';
import { borrowerCandidates, pendingSale, marketLocked } from '../../../packages/engine/transfer-market';
import {
    platforms,
    dailySocialPlatforms,
    communityManager,
    socialSettings,
    socialAutomationActive,
    streamingPlatforms,
    activeStream,
    fatigue,
    mediaMinimum,
    performancePlan,
    type MediaTerms
} from '../../../packages/engine/community';
import { shareholderProfile, dividendCapacity } from '../../../packages/engine/governance';
import { baseDirectorSalary, grantLimit, salePrice } from '../../../packages/engine/director-wealth';
import { transferWindow } from '../../../packages/engine/ecosystem';
import { competitiveRanking, regionalCoefficients } from '../../../packages/engine/season';
import { loanCandidates, loanMinimum } from '../../../packages/engine/loans';
import { sportStyles, draftPool, sportPlan, recommendation, academyRows, academyPolicy, pressMatches, pressChoices } from '../../../packages/engine/sport';
import { talentProfile as academyTalent } from '../../../packages/engine/talent';
import { facilityName, availableJerseySponsors, jerseyPlacement, jerseySlots, type JerseySlot } from '../../../packages/engine/treasury';
import { commercialMarkets, sponsorCategories, marketName, brandAvailableInMarket, brandMatchesSearch } from '../../../packages/engine/commercial-data';
import {
    geographicRegions,
    subregions,
    subregionFor,
    flag,
    currencyFor,
    toLocal,
    toEuros,
    formatMoney,
    localizeEuroText
} from '../../../packages/engine/geography';
import {
    banks,
    banksFor,
    bankCap,
    bankEligible,
    allBrands,
    brandFor,
    displayClubName,
    displayTeamName,
    activeNaming,
    debtBalance,
    monthlyPayment,
    sponsorConflictReasons
} from '../../../packages/engine/treasury';
import { fundingValuation, fundingPurposes, fundingPolicy } from '../../../packages/engine/funding';
import { financeForecast } from '../../../packages/engine/finance';
import { staffRoles, staffMarket, staffIndemnity, type StaffMember, type StaffCandidate } from '../../../packages/engine/staff';
import { jobClubs } from '../../../packages/engine/director';
import { messageContent, type InboxMessage } from '../../../packages/engine/messages';
import type { SlotNegotiation } from '../../../packages/engine/world';
import { futureDates, qualifierTargets, openDate, statuses, regionalStartingCash, reservedPlayer } from '../../../packages/engine/career-options';
import type { RealClub } from '../../../packages/engine/real-data';
import { attributes, fixtures, pool, trainingPlans, type Match } from '../../../packages/engine/season';
import { gameArtwork, isWordmark } from './branding';
import { countryProfile, agentFor, languageFit, needsPermit, visaEligible } from '../../../packages/engine/world';
import { scrimReadiness, officialReadiness } from '../../../packages/engine/ecosystem';
import {
    coachPlan,
    coachOpinion,
    scrimOpponents,
    teamPayroll,
    closureCost,
    relocationCost,
    leagueConflict,
    canAcquire,
    accessCost
} from '../../../packages/engine/management';
import { coachFor, campaignPoolOpen } from '../../../packages/engine/recruitment';
import type { Negotiation } from '../../../packages/engine/recruitment';
import { FinanceComponent } from './features/finance/finance.component';
import { WorldMarketComponent } from './features/world-market/world-market.component';
import { CalendarComponent } from './features/calendar/calendar.component';
import { SupportersComponent } from './features/supporters/supporters.component';
import { DataEditorComponent } from './features/data-editor/data-editor.component';
import { OpportunitiesComponent } from './features/opportunities/opportunities.component';
import { FutureContractsComponent } from './features/future-contracts/future-contracts.component';
import { ChatWindowsComponent } from './features/chat-windows/chat-windows.component';
import { Component, ElementRef, ViewChild, HostListener } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { options, leagueOf, lineup, isLocal, age, findLeague } from '../../../packages/engine/ecosystem';
import { talentProfile, scoutRange, teamFor, belongs } from '../../../packages/engine/talent';
import { recruitmentReport, isEnabledGame, disciplines } from '../../../packages/engine/engine';
import type { State, Player, Division } from '../../../packages/engine/engine';
@Component({
    selector: 'app-root',
    standalone: true,
    imports: [CommonModule, FormsModule, BrandComponent, NavigationComponent, ReplayMapComponent, FinanceComponent, WorldMarketComponent, CalendarComponent, SupportersComponent, DataEditorComponent, OpportunitiesComponent, FutureContractsComponent, ChatWindowsComponent, DeadlinesComponent],
    templateUrl: './app.html'
})
export class App {
    readonly liveApproaches = approaches;
    readonly weekOptions = weeklyPlans;
    readonly weekLabels = ['J1', 'J2', 'J3', 'J4', 'J5', 'J6', 'J7'];
    liveOpponent = '';
    liveBestOf: 1 | 3 | 5 = 3;
    liveApproach: Approach = 'équilibré';
    get liveSession() {
        return this.state ? currentLive(this.state) : undefined;
    }
    private liveCache?: {
        state: State;
        team: string;
        rows: ReturnType<typeof liveOpponents>
    };
    get liveChoices() {
        const s = this.state, d = this.managed;
        if (!s || !d) return [];
        if (this.liveCache?.state !== s || this.liveCache.team !== d.id) this.liveCache = { state: s, team: d.id, rows: liveOpponents(s, d) };
        return this.liveCache.rows;
    }
    get liveSupported() {
        return !!this.managed && disciplines.find(g => g.id === this.managed?.game)?.family !== 'BR';
    }
    private liveFrameCache?: {
        session: NonNullable<ReturnType<typeof currentLive>>;
        frame: ReturnType<typeof replayFrame>
    };
    get liveMap() {
        const x = this.liveSession;
        if (!x) return null;
        if (this.liveFrameCache?.session !== x) this.liveFrameCache = { session: x, frame: replayFrame(x.match, x.match.timeline!.length - 1, x.family) };
        return this.liveFrameCache.frame;
    }
    get liveHistory() {
        const s = this.state;
        return (s?.generation?.history ?? []).filter(x => x.club === s?.name && x.mandate === (s?.director?.started ?? 1) && x.status === 'complete');
    }
    get rivalRows() {
        const s = this.state;
        return Object.entries(s?.generation?.rivals ?? {}).filter(([k]) => {
            try {
                const [club, mandate, team] = JSON.parse(k);
                return club === s?.name && mandate === (s?.director?.started ?? 1) && team === this.manageTeam;
            } catch {
                return false;
            }
        }).map(([, v]) => v).sort((a, b) => b.meetings - a.meetings);
    }
    calendarSettings(d: Division) {
        return calendarProfile(d);
    }
    splitCountdown(d: Division) {
        return this.state ? daysToSplit(this.state, d) : 0;
    }
    get weekPlan() {
        return (this.state ? savedWeek(this.state, this.manageTeam) : undefined) ?? Array<WeeklyPlan>(7).fill('équilibré');
    }
    async changeWeek(i: number, p: WeeklyPlan) {
        const plans = [...this.weekPlan];
        plans[i] = p;
        await this.act('weekly-plan', { teamId: this.manageTeam, plans });
    }
    async startLive() {
        await this.act('live-start', { teamId: this.manageTeam, opponent: this.liveOpponent, bestOf: this.liveBestOf });
    }
    sponsorCounterId = '';
    sponsorCounterAmount = 100;
    sponsorCounterMonths = 6;
    sponsorCounterManufacturing: ManufacturingPackage = 'standard';
    sponsorCounterWinRate = 0;
    sponsorCounterMedia = 0;
    sponsorCounterGrowth = 10;
    openSponsorCounter(x: Sponsor) {
        this.sponsorCounterId = x.id;
        this.sponsorCounterAmount = x.monthly;
        this.sponsorCounterMonths = x.months;
        this.sponsorCounterManufacturing = x.manufacturing ?? 'standard';
        this.sponsorCounterWinRate = Math.round((x.minWinRate ?? 0) * 100);
        this.sponsorCounterMedia = x.mediaTarget ?? 0;
        this.sponsorCounterGrowth = Math.max(0, Math.min(100, Math.round((x.target / Math.max(1, this.state?.fans ?? 1) - 1) * 100)));
    }
    async sendSponsorCounter() {
        await this.act('commercial-counter', { id: this.sponsorCounterId, amount: this.sponsorCounterAmount, months: this.sponsorCounterMonths, manufacturing: this.sponsorCounterManufacturing, winRate: this.sponsorCounterWinRate, mediaTarget: this.sponsorCounterMedia, growthTarget: this.sponsorCounterGrowth });
        if (!this.error) this.sponsorCounterId = '';
    }

    mobileNavOpen = false;
    readonly release = RELEASE_VERSION;
    serverRelease = '';
    get releaseMismatch() {
        return !!this.serverRelease && this.serverRelease !== this.release;
    }
    readonly appearanceOptions = appearanceOptions;
    uiNotice = '';
    appearance: Appearance = this.loadAppearance();
    private loadAppearance() {
        try {
            return readAppearance(localStorage.getItem('ee.appearance'));
        } catch {
            return 'empire' as const;
        }
    }
    changeAppearance(value: string) {
        this.appearance = readAppearance(value);
        try {
            localStorage.setItem('ee.appearance', this.appearance);
        } catch {/* preference only */ }
    }
    get uiTheme() {
        return appearancePalette(this.theme, this.appearance, this.state?.jersey?.primary);
    }

    customName = 'Empire Invitational';
    customFormat: CustomFormat = 'league';
    customSearch = '';
    customEditId = '';
    customBestOf: 1 | 3 | 5 = 3;
    customDelay = 7;
    customInterval = 7;
    customOpponents: string[] = [];
    customTeam = '';
    get customTeamId() {
        return this.state?.divisions.some(d => d.id === this.customTeam) ? this.customTeam : this.manageTeam || this.state?.divisions[0]?.id || '';
    }
    get customAvailable() {
        return this.state ? customCandidates(this.state, this.customTeamId) : [];
    }
    get customRows() {
        return this.state ? customCompetitions(this.state).filter(c => c.ownerName === this.state?.name).map(c => ({
            ...c,
            table: customTable(c),
            totalRounds: customRounds(c),
            formatLabel: ({ league: 'Championnat simple', double: 'Championnat aller-retour', cup: 'Coupe' })[customFormat(c)]
        })) : [];
    }
    get customFiltered() {
        const q = this.customSearch.trim().toLowerCase();
        return this.customAvailable.filter(c => (c.name + ' ' + this.leagueLabel(c.league)).toLowerCase().includes(q)).slice(0, 100);
    }
    get customValid() {
        const count = this.customEditId ? (this.customRows.find(c => c.id === this.customEditId)?.teams.length ?? 0) - 1 : this.customOpponents.length;
        return (this.customFormat === 'cup' ? [1, 3, 7] : [1, 3, 5, 7]).includes(count);
    }
    customTeamName(c: CustomCompetition, id: string | null | undefined) {
        return c.teams.find(t => t.id === id)?.name ?? '—';
    }
    editCustom(c: CustomCompetition) {
        this.customEditId = c.id;
        this.customTeam = c.teamId;
        this.customName = c.name;
        this.customFormat = customFormat(c);
        this.customBestOf = c.bestOf;
        this.customInterval = c.interval;
        this.customDelay = Math.max(1, c.start - (this.state?.day ?? 1));
        this.customOpponents = c.teams.filter(t => t.id !== c.teamId).map(t => t.id);
    }
    resetCustom() {
        this.customEditId = '';
        this.customOpponents = [];
        this.customName = 'Empire Invitational';
        this.customFormat = 'league';
        this.customDelay = 7;
        this.customInterval = 7;
        this.customBestOf = 3;
    }

    changeCustomTeam(id: string) {
        this.customTeam = id;
        this.customOpponents = [];
        this.customSearch = '';
    }
    toggleCustomOpponent(id: string, checked: boolean) {
        this.customOpponents = checked ? [...new Set([...this.customOpponents, id])].slice(0, 7) : this.customOpponents.filter(x => x !== id);
    }
    async createCustom() {
        await this.act(this.customEditId ? 'custom-edit' : 'custom-create', {
            id: this.customEditId,
            teamId: this.customTeamId,
            name: this.customName,
            format: this.customFormat,
            bestOf: this.customBestOf,
            delay: this.customDelay,
            interval: this.customInterval,
            opponents: this.customOpponents
        });
        if (!this.error) this.resetCustom();
    }
    get analysisMatch() {
        return this.matchDetail ? matchAnalysis(this.matchDetail) : null;
    }
    timelineSide = 'all';
    get filteredTimeline() {
        const m = this.matchDetail;
        return (m?.timeline ?? []).map((event, index) => ({ event, index })).filter(x => this.timelineSide === 'all' || x.event.team === (this.timelineSide === 'home' ? m?.home : m?.away));
    }
    jumpReplay(index: number) {
        if (index >= 0 && index < this.replayCount) {
            this.stopReplay();
            this.replayStep = index;
        }
    }
    private failedMedia = new Set<string>();
    mediaUrl(url: unknown) {
        const valid = providerImage(url);
        return valid && !this.failedMedia.has(valid) ? valid : null;
    }
    mediaError(url: unknown) {
        const valid = providerImage(url);
        if (valid) this.failedMedia.add(valid);
    }
    leagueLogo(id: string) {
        return this.mediaUrl(this.catalog.leagueMedia?.find((x: any) => x.leagueId === id)?.imageUrl);
    }
    get activeClubLogo() {
        const d = this.managed, s = this.state;
        if (!d || !s) return null;
        const p = s.players.find(p => p.club === 'SELF' && p.divisionId === d.id && p.biography?.teamName?.toLowerCase() === s.name.toLowerCase() && this.mediaUrl(p.biography?.teamImageUrl));
        return this.mediaUrl(p?.biography?.teamImageUrl);
    }
    get realCoverage() {
        const real = this.state?.players.filter(p => p.identityKind === 'real') ?? [];
        return {
            total: real.length,
            linked: real.filter(p => p.biography?.providerId).length,
            photos: real.filter(p => providerImage(p.biography?.imageUrl)).length,
            birthdays: real.filter(p => p.biography?.birthday).length
        };
    }
    personKind: 'player' | 'staff' = 'player';
    personId = '';
    personDraft = '';
    openPerson(kind: 'player' | 'staff', id: string) {
        this.personKind = kind;
        this.personId = id;
        this.personDraft = '';
        this.agencyChat = '';
    }
    get personName() {
        return this.personKind === 'player' ? this.player(this.personId)?.name : this.state?.staff.find(x => x.id === this.personId)?.name;
    }
    get personMessages() {
        return this.state ? dialogue(this.state, this.personKind, this.personId)?.messages ?? [] : [];
    }
    async sendPerson() {
        const text = this.personDraft.trim();
        if (!text || !this.personId) return;
        await this.act('person-chat', { kind: this.personKind, id: this.personId, text });
        if (!this.error) this.personDraft = '';
    }
    contractOpen = false;
    contractTerms: Terms = { salary: 500, months: 12, buyout: 0, signing: 0, bonus: 0, extension: 0, appearances: 0 };
    openContract(p: Player) {
        this.contractTerms = {
            salary: p.salary,
            months: Math.min(48, Math.max(12, Math.ceil((p.until - (this.state?.day ?? 1)) / 30) + 1)),
            buyout: p.buyout,
            signing: 0,
            bonus: p.bonus,
            extension: 0,
            appearances: 0
        };
        this.contractOpen = true;
    }
    get activeContract() {
        return this.state && this.modalPlayer ? contractOffer(this.state, this.modalPlayer.id) : undefined;
    }
    get activeClause() {
        return this.state && this.modalPlayer ? clauseFor(this.state, this.modalPlayer.id) : undefined;
    }
    async proposeContract() {
        if (this.modalPlayer) await this.act('contract-propose', {
            id: this.modalPlayer.id,
            ...this.contractTerms,
            appearances: this.contractTerms.extension ? this.contractTerms.appearances : 0
        });
    }
    get youthTables() {
        const s = this.state, d = this.sd;
        if (!s || !d) return [];
        return (['reserve', 'academy'] as const).flatMap(level => {
            const league = youthLeague(s, d.id, level);
            return league ? [{ league, rows: youthTable(league) }] : [];
        });
    }
    get managerReputation() {
        return this.state ? reputation(this.state) : 50;
    }
    clubRelation(id: string) {
        return this.state ? relationScore(this.state, id) : 50;
    }

    toBps(n: number) {
        return Math.round(n * 100);
    }
    contractYears = 1;
    contractBonus = 0;
    contractSeverance = 0;
    contractAutoTitle = false;
    contractObjective = 60;
    jobStrategy = 'performance';
    jobYears = 1;
    jobBonus = 0;
    jobSeverance = 0;
    jobAutoTitle = false;
    dividendAmount = 0;
    holdingName = '';
    portfolioClub = '';
    portfolioPercent = 5;
    portfolioPrice = 100000;
    resalePercent = 1;
    get hasHistoricalBoard() {
        return !!this.state?.funding?.shareholders.some(h => h.id === 'BOARD');
    }
    get canApproach() {
        const x = this.state?.director;
        return !!x && !x.jobs.some(j => j.status === 'scheduled') && (this.unemployed || x.role === 'director' && !!x.contract && x.contract.end - (this.state?.day ?? 0) <= 90 && x.contract.renewal !== 'signed');
    }
    get canSeeJobs() {
        return this.canApproach || !!this.state?.director?.jobs.some(j => ['offered', 'scheduled', 'pending'].includes(j.status));
    }
    get boardProfiles() {
        return (this.state?.funding?.shareholders ?? []).map(h => ({ ...h, ...shareholderProfile(h) }));
    }
    get dividendLimit() {
        const s = this.state;
        return s && s.director?.wealth?.currentKey ? dividendCapacity(s, s.director.wealth.currentKey) : 0;
    }
    get boardMotions() {
        return this.state?.director?.governance?.motions.slice().reverse() ?? [];
    }
    get investmentClubs() {
        const s = this.state;
        return s?.world?.clubs.filter(c => c.active && !s.director?.wealth?.holdings.some(h => h.teamIds.includes(c.id))).slice(0, 200) ?? [];
    }
    async interview(j: any) {
        await this.act('job-interview', {
            id: j.id,
            strategy: this.jobStrategy,
            years: this.jobYears,
            salary: this.jobRequestedSalary(j.clubId),
            bonus: this.jobBonus,
            severance: this.jobSeverance,
            autoTitle: this.jobAutoTitle
        });
    }
    initialSalaryPercent = 100;
    renewalSalary = 0;
    renewalEquity = 0;
    shareSeller = 'BOARD';
    sharePercent = 1;
    sharePrice = 0;
    sharePlan = '';
    get initialContractCountry() {
        return this.mode === 'real' ? this.realSelection?.country ?? this.country : this.country;
    }
    get initialContractSalary() {
        const cash = this.mode === 'real' ? this.realSelection?.cash ?? 0 : this.mode === 'existing' ? (this.startLeague && this.catalog.leagues.some((l: any) => l.id === this.startLeague && l.tier === 1) ? 1500000 : 350000) : regionalStartingCash(this.statusOptions.find(x => x.id === this.status)?.cash ?? 100000, this.country);
        return baseDirectorSalary(cash, this.initialContractCountry);
    }
    get initialSalaryOffer() {
        return Math.round(this.initialContractSalary * this.initialSalaryPercent / 100);
    }
    get personalWealth() {
        return this.state?.director?.wealth;
    }
    get contractGrantLimit() {
        return this.state ? grantLimit(this.state) / 100 : 0;
    }
    get shareSellers() {
        return this.state?.funding?.shareholders.filter(x => x.id !== 'SELF') ?? [];
    }
    get shareEstimate() {
        return this.state ? salePrice(this.state, Math.round(this.sharePercent * 100)) : 0;
    }
    get shareTarget() {
        return this.shareSellers.find(x => x.id === this.shareSeller);
    }
    jobRequestedSalary(id: string) {
        return Math.round(this.jobSalary(id) * this.initialSalaryPercent / 100);
    }
    jobSalary(id: string) {
        const c = this.state?.world?.clubs.find(c => c.id === id);
        return c ? baseDirectorSalary(c.cash, c.country) : 0;
    }
    async negotiateDirector() {
        await this.act('director-renegotiate', {
            salary: this.renewalSalary || this.state?.director?.contract?.salary,
            bps: Math.round(this.renewalEquity * 100),
            years: this.contractYears,
            bonus: this.contractBonus,
            severance: this.contractSeverance,
            autoTitle: this.contractAutoTitle,
            objective: this.contractObjective
        });
    }
    async offerShares() {
        await this.act('director-share-offer', { seller: this.shareSeller, bps: Math.round(this.sharePercent * 100), price: this.sharePrice, plan: this.sharePlan });
    }
    catalog: any = { disciplines: [], legacyDisciplines: [], clubs: [], rooms: [], countries: [], leagues: [] };
    saves: any[] = [];
    state: State | null = null;
    id = '';
    version = 0;
    error = '';
    busy = false;
    tab = 'Accueil';
    tabs = [
        'Accueil',
        'Divisions',
        'Direction sportive',
        'Scrims',
        'Ligues',
        'Effectifs',
        'Mercato',
        'SoloQ / Ranked',
        'Scouting',
        'Détections & essais',
        'Maillots',
        'Merchandising',
        'Gaming house',
        'Personnel',
        'Finances'
    ];
    expansionLeague = '';
    expansionName = '';
    acquisition = false;
    teamTarget = '';
    ladderGame = '0';
    ladderServer = '';
    ladderRole = '';
    ladderAge = 100;
    ladderSearch = '';
    ladderPage = 0;
    ladderFreeOnly = false;
    scoutDays = 7;
    onlyShortlist = false;
    mode = 'new';
    careerRole: 'owner' | 'director' = 'director';
    jobSearch = '';
    jobTier = 'all';
    name = 'NOVA Esports';
    club = 'NOVA Esports';
    cash = 100000;
    game = '0';
    country = 'FR';
    expansionCountry = 'FR';
    residencyMode = 'strict';
    startLeague = '';
    filter = '';
    nationFilter = '';
    leagueFilter = '0';
    leagueCountry = 'FR';
    selected: Player | null = null;
    offer = { salary: 3000, months: 12, buyout: 100000, signing: 0, bonus: 0, fee: 0, promise: 'none' };
    jersey = { primary: '#161d35', secondary: '#7867ff', pattern: 'diagonal', sponsor: '' };
    merchandiseCatalog = merchandiseCatalog;
    product = { productId: 'jersey', scope: 'club', qty: 100, price: 59, edition: 'standard', playerId: '' };
    get merchPlayers() {
        return (this.state?.players ?? []).filter(p => p.club === 'SELF' && p.until > (this.state?.day ?? 0) && (this.product.scope === 'club' || p.divisionId === this.product.scope));
    }
    get merchRevenue() { return (this.state?.products ?? []).reduce((n, p) => n + p.price * p.sold, 0); }
    get merchRoyalties() { return (this.state?.products ?? []).reduce((n, p) => n + (p.royaltiesPaid ?? 0), 0); }
    get merchStock() { return (this.state?.products ?? []).reduce((n, p) => n + p.stock, 0); }
    merchMargin(p: State['products'][number]) {
        const total = p.stock + p.sold;
        return p.price * p.sold - (p.royaltiesPaid ?? 0) - Math.round((p.productionCost ?? (p.unitCost ?? 0) * total) * p.sold / Math.max(1, total));
    }
    manufacturingPackages = manufacturingPackages;
    manufacturingOptions = Object.keys(manufacturingPackages) as ManufacturingPackage[];
    sponsorManufacturing: ManufacturingPackage = 'standard';
    sponsorWinRate = 25;
    sponsorMediaTarget = 2;
    sponsorGrowthTarget = 10;
    get requestedManufacturing(): ManufacturingPackage {
        return this.selectedBrand?.category === 'Équipementier' && this.sponsorKind !== 'facility' ? this.sponsorManufacturing : 'standard';
    }
    tenderMarket = 'GLOBAL';
    tenderCategory = 'ALL';
    grantSponsorId = '';
    grantDivisionId = '';
    grantPlayerId = '';
    grantSearch = '';
    get grantSponsors() {
        const s = this.state;
        return (s?.treasury?.sponsors ?? []).filter(x => x.status === 'active' && x.kind !== 'facility' && x.end > (s?.day ?? 0));
    }
    get grantPlayers() {
        const d = this.state?.divisions.find(d => d.id === this.grantDivisionId);
        const q = this.grantSearch.trim().toLowerCase();
        if (!d || q.length < 2) return [];
        return (this.state?.players ?? []).filter(p => p.club !== 'SELF' && p.game === d.game && p.rating >= 60 && p.name.toLowerCase().includes(q)).slice(0, 100);
    }
    grantPlayerName(id: string) { return this.state?.players.find(p => p.id === id)?.name ?? id; }
    grantSponsorName(id: string) { const x = this.state?.treasury?.sponsors.find(x => x.id === id); return x ? this.brandName(x.brandId) : id; }
    grantStatus(status: string) { return ({ pending: 'En attente', offered: 'Proposé', approved: 'Approuvé', paid: 'Versé', expired: 'Expiré', cancelled: 'Annulé' } as Record<string, string>)[status] ?? status; }
    canRenewSponsor(x: Sponsor) {
        const day = this.state?.day ?? 0;
        return ['active', 'expired'].includes(x.status) && x.end <= day + 14 && x.end >= day - 30 && !(this.state?.treasury?.sponsors ?? []).some(y => y.renewalOf === x.id && ['pending','offered','counter','active'].includes(y.status));
    }

    get merchQuote() {
        if (!this.state) return null;
        try { return merchandiseQuote(this.state, this.product.productId, this.product.qty, this.product.scope, this.product.edition, this.product.playerId); } catch { return null; }
    }
    updateMerchPrice() {
        const quote = this.merchQuote;
        if (quote) this.product.price = quote.recommendedPrice;
    }
    sponsorRequiredFans = sponsorRequiredFans;
    sponsorEligibleOnly = false;
    get sponsorAudienceError() {
        return this.state && this.selectedBrand ? sponsorAudienceReason(this.state, this.selectedBrand, this.sponsorKind) : '';
    }
    get sponsorBudgetPreview() {
        return this.state && this.selectedBrand ? sponsorBudget(this.state, this.selectedBrand, { kind: this.sponsorKind, scope: this.sponsorScope, market: this.sponsorTarget, tier: this.sponsorTier, exclusive: this.sponsorExclusive, manufacturing: this.requestedManufacturing, minWinRate: this.sponsorObligations ? this.sponsorWinRate / 100 : 0, mediaTarget: this.sponsorObligations ? this.sponsorMediaTarget : 0 }) : 0;
    }
    sponsorOfferAudienceError(x: { brandId: string; kind?: string }) {
        const brand = this.brands.find(b => b.id === x.brandId);
        return this.state && brand ? sponsorAudienceReason(this.state, brand, x.kind === 'naming' || x.kind === 'facility' ? x.kind : 'standard') : '';
    }
    roles = ['Coach', 'Scout', 'Commercial'];
    tasks = ['training', 'recruitment', 'commerce'];
    staffRoles = staffRoles;
    staffRole = 'Assistant coach';
    staffAtHeadquarters = false;
    staffCandidateId = '';
    staffMemberId = '';
    staffSalary = 2000;
    staffMonths = 12;
    sponsorScope = 'club';
    sponsorTier: SponsorTier = 'secondary';
    sponsorExclusive = false;
    sponsorJersey = '';
    sponsorFacility = 0;
    sponsorObligations = true;
    jerseyDivision = '';
    marketingMarket = 'EUW';
    marketingCountry = 'FR';
    marketingGame = '0';
    marketingBudget = 1000;
    creatorProfile = 0;
    financeTab = 'overview';
    resignConfirm = false;
    commercialMarkets = commercialMarkets;
    sponsorCategories = sponsorCategories;
    sponsorMarket = 'ALL';
    sponsorLocalOnly = false;
    sponsorComparisonCategory = 'ALL';
    readonly campaignPoolOpen = campaignPoolOpen;
    sponsorCategory = 'ALL';
    sponsorSearch = '';
    sponsorKind: NonNullable<Sponsor['kind']> = 'standard';
    sponsorPlacement = 'prefix';
    customBrandName = '';
    customBrandCategory = sponsorCategories[0];
    customBrandMarket = 'GLOBAL';
    bankId = 'local';
    bankAmount = 25000;
    bankMonths = 24;
    sponsorBrand = 'gear';
    sponsorAmount = 1500;
    sponsorMonths = 12;
    geographicRegions = geographicRegions;
    creationRegion = 'EMEA';
    get creationGroups() {
        return subregions.filter(g => g.region === this.creationRegion).map(g => ({
            ...g,
            options: g.countries.map(id => this.catalog.countries.find((c: any) => c.id === id)).filter(Boolean).map((c: any) => ({ ...c, label: flag(c.id) + ' ' + c.name })).sort((a: any, b: any) => a.name.localeCompare(b.name, 'fr'))
        })).filter(g => g.options.length);
    }
    changeCreationRegion(value: string) {
        this.creationRegion = value;
        const first = this.creationGroups[0]?.options[0];
        if (first) this.country = first.id;
        this.startLeague = '';
    }
    changeCreationCountry(value: string) {
        this.country = value;
        this.startLeague = '';
    }
    get currencyCountry() {
        return this.state?.country ?? this.country;
    }
    get localCurrency() {
        return currencyFor(this.currencyCountry);
    }
    get bankRegion() {
        return subregionFor(this.currencyCountry)?.name ?? 'International';
    }
    get banks() {
        return banksFor(this.currencyCountry);
    }
    get selectedBank() {
        return this.banks.find(b => b.id === this.bankId);
    }
    get bankMaximum() {
        return this.selectedBank ? bankCap(this.selectedBank, this.currencyCountry) : 0;
    }
    get bankAmountLocal() {
        return toLocal(this.bankAmount, this.currencyCountry);
    }
    set bankAmountLocal(v: number) {
        this.bankAmount = toEuros(Number(v) || 0, this.currencyCountry);
    }
    get bankMinLocal() {
        return toLocal(5000, this.currencyCountry);
    }
    get bankMaxLocal() {
        return toLocal(this.bankMaximum, this.currencyCountry);
    }
    get bankCanRequest() {
        return !!(this.state && this.selectedBank && bankEligible(this.selectedBank, this.state) && this.bankAmount >= 5000 && this.bankAmount <= this.bankMaximum);
    }
    bankLimit(id: string) {
        const b = banks.find(x => x.id === id);
        return b ? bankCap(b, this.currencyCountry) : 0;
    }
    bankAvailable(id: string) {
        const b = banks.find(x => x.id === id);
        return !!(b && this.state && bankEligible(b, this.state));
    }
    startingMoney(base: number) {
        return this.money(regionalStartingCash(base, this.country), this.country);
    }
    playerCurrency(p: Player) {
        if (p.club === 'SELF' && this.state) return teamFor(this.state, p)?.country ?? this.state.country;
        return this.state?.world?.clubs.find(c => c.id === p.club)?.country ?? p.nationality;
    }
    localText(text: string | null | undefined, cc = this.currencyCountry) {
        return localizeEuroText(text ?? '', cc);
    }
    get loanEstimate() {
        return monthlyPayment(Math.max(0, Number(this.bankAmount) || 0), banks.find(x => x.id === this.bankId)?.rate ?? 8, Math.max(1, Number(this.bankMonths) || 1));
    }
    get debt() {
        return this.state ? debtBalance(this.state) : 0;
    }
    bankName(id: string) {
        return banks.find(b => b.id === id)?.name ?? id;
    }
    get brands() {
        return this.state ? allBrands(this.state) : [];
    }
    get filteredBrands() {
        const q = this.sponsorSearch.trim().toLocaleLowerCase();
        const market = this.sponsorMarket;
        return this.brands.filter(b => brandAvailableInMarket(b, market) && (!this.sponsorEligibleOnly || (this.state?.fans ?? 0) >= sponsorRequiredFans(b, this.sponsorKind)) && (!this.sponsorLocalOnly || market === 'ALL' || market === 'GLOBAL' || b.market !== 'GLOBAL') && (this.sponsorCategory === 'ALL' || b.category === this.sponsorCategory) && brandMatchesSearch(b, q)).sort((a, b) => {
            const rank = (brand: typeof a) => brand.market === market ? 0 : brand.market === 'GLOBAL' ? 2 : 1;
            return (market === 'ALL' ? 0 : rank(a) - rank(b)) || a.name.localeCompare(b.name, 'fr');
        });
    }
    get selectedBrand() {
        return this.brands.find(b => b.id === this.sponsorBrand);
    }
    get naming() {
        return this.state ? activeNaming(this.state) : undefined;
    }
    get commercialName() {
        return this.state ? displayClubName(this.state) : this.name;
    }
    teamDisplay(name: string, id?: string) {
        return this.state ? displayTeamName(this.state, name, id) : name;
    }
    marketLabel(id: string) {
        return marketName(id);
    }
    marketCountry(id: string) {
        return subregions.find(r => r.id === id)?.countries[0] ?? this.currencyCountry;
    }
    brandName(id: string) {
        return this.state ? brandFor(this.state, id)?.name ?? id : id;
    }
    get sponsorTarget() {
        const brand = this.selectedBrand;
        if (!brand) return 'GLOBAL';
        if (this.sponsorMarket !== 'ALL') return this.sponsorMarket;
        const local = subregionFor(this.currencyCountry)?.id ?? 'GLOBAL';
        return brandAvailableInMarket(brand, local) ? local : brand.market;
    }
    get sponsorNamingPreview() {
        const b = this.selectedBrand?.name ?? 'Sponsor';
        const n = this.state?.divisions.find(d => d.id === this.sponsorScope)?.name ?? this.state?.name ?? this.name;
        return this.sponsorPlacement === 'suffix' ? n + ' ' + b : b + ' ' + n;
    }
    changeSponsorFilters() {
        if (!this.filteredBrands.some(b => b.id === this.sponsorBrand)) this.sponsorBrand = this.filteredBrands[0]?.id ?? '';
    }
    async addBrand() {
        await this.act('commercial-add-brand', { name: this.customBrandName, category: this.customBrandCategory, market: this.customBrandMarket });
        if (!this.error) {
            this.sponsorSearch = this.customBrandName.trim();
            this.sponsorMarket = 'ALL';
            this.sponsorCategory = 'ALL';
            this.changeSponsorFilters();
            this.customBrandName = '';
        }
    }
    get sponsorComparison() {
        return (this.state?.treasury?.sponsors ?? []).filter(x => ['pending', 'offered', 'counter'].includes(x.status) && x.expires >= (this.state?.day ?? 0) && (this.sponsorComparisonCategory === 'ALL' || this.sponsorSector(x.brandId) === this.sponsorComparisonCategory)).sort((a, b) => Number(a.status === 'pending') - Number(b.status === 'pending') || b.monthly - a.monthly || b.monthly * b.months - a.monthly * a.months);
    }
    get inboundEnabled() {
        return this.state?.recruitment?.inboundEnabled !== false;
    }

    get sponsorConflicts() {
        return this.state && this.selectedBrand ? sponsorConflictReasons(this.state, {
            brandId: this.sponsorBrand,
            kind: this.sponsorKind,
            scope: this.sponsorKind === 'facility' ? 'club' : this.sponsorScope,
            tier: this.sponsorTier,
            exclusive: this.sponsorExclusive,
            jerseySlot: this.sponsorKind === 'facility' ? undefined : this.sponsorJersey,
            facility: this.sponsorKind === 'facility' ? Number(this.sponsorFacility) : undefined
        }) : [];
    }
    sponsorOfferConflicts(x: Parameters<typeof sponsorConflictReasons>[1]) {
        return this.state ? [...sponsorConflictReasons(this.state, x), ...([this.sponsorOfferAudienceError(x)].filter(Boolean))] : [];
    }
    sponsorSector(id: string) {
        return this.state ? brandFor(this.state, id)?.category ?? 'Secteur non renseigné' : 'Secteur non renseigné';
    }
    async requestSponsor(quote = false) {
        await this.act('commercial-request', {
            quote,
            brandId: this.sponsorBrand,
            amount: this.sponsorAmount,
            months: this.sponsorMonths,
            kind: this.sponsorKind,
            placement: this.sponsorPlacement,
            market: this.sponsorTarget,
            scope: this.sponsorScope,
            tier: this.sponsorTier,
            exclusive: this.sponsorExclusive,
            jerseySlot: this.sponsorKind === 'facility' ? '' : this.sponsorJersey,
            facility: Number(this.sponsorFacility),
            obligations: this.sponsorObligations,
            manufacturing: this.requestedManufacturing,
            winRate: this.sponsorObligations ? this.sponsorWinRate : 0,
            mediaTarget: this.sponsorObligations ? this.sponsorMediaTarget : 0,
            growthTarget: this.sponsorGrowthTarget
        });
    }

    flag = flag;
    get marketing() {
        return this.state?.treasury?.marketing;
    }
    get marketingCountries() {
        return subregions.find(r => r.id === this.marketingMarket)?.countries ?? [];
    }
    changeMarketingMarket() {
        this.marketingCountry = this.marketingCountries[0] ?? 'FR';
    }
    get marketingDiscipline() {
        return this.state?.divisions.some(d => d.game === this.marketingGame) ? this.marketingGame : this.state?.divisions[0]?.game ?? '';
    }
    async marketingAct(type: string) {
        await this.act(type, {
            market: this.marketingMarket,
            country: this.marketingCountry,
            game: this.marketingDiscipline,
            budget: this.marketingBudget,
            profile: Number(this.creatorProfile)
        });
    }
    get audienceRows() {
        return Object.entries(this.marketing?.audience ?? {}).map(([key, fans]) => {
            const [country, game] = key.split(':');
            return { country, game, fans };
        }).sort((a, b) => b.fans - a.fans);
    }
    gameLabel(id: string) {
        return this.catalog.disciplines.find((g: any) => g.id === id)?.name ?? this.catalog.legacyDisciplines.find((g: any) => g.id === id)?.name ?? id;
    }
    get shirtTeam() {
        return this.state?.divisions.find(d => d.id === this.jerseyDivision) ?? this.state?.divisions[0];
    }
    shirtSlots = jerseySlots;
    shirtLabels: Record<JerseySlot, string> = {
        chest: 'Centre poitrine',
        left: 'Manche gauche',
        right: 'Manche droite',
        bottom: 'Bas du maillot',
        leftShoulder: 'Épaule gauche',
        rightShoulder: 'Épaule droite'
    };
    shirtDraft: Partial<Record<JerseySlot, string>> = {};
    get shirtAvailable() {
        return this.state && this.shirtTeam ? availableJerseySponsors(this.state, this.shirtTeam.id) : [];
    }
    shirtName(id: string) {
        return this.state ? brandFor(this.state, id)?.name ?? id : id;
    }
    shirtFixed(slot: JerseySlot) {
        return this.shirtAvailable.find(x => x.jerseySlot === slot);
    }
    loadShirt(id: string) {
        this.jerseyDivision = id;
        this.shirtDraft = {};
        if (this.state && this.shirtTeam) for (const slot of jerseySlots) this.shirtDraft[slot] = jerseyPlacement(this.state, this.shirtTeam.id, slot);
    }
    shirtChoices(slot: JerseySlot) {
        return this.shirtAvailable.filter(x => (!x.jerseySlot || x.jerseySlot === slot) && (!jerseySlots.some(k => k !== slot && this.shirtDraft[k] === x.id)));
    }
    get shirtSponsors() {
        return jerseySlots.flatMap(slot => {
            const x = this.shirtAvailable.find(x => x.id === this.shirtDraft[slot]);
            return x ? [{ slot, name: this.shirtName(x.brandId), logo: this.state?.treasury?.marketing?.logos[x.brandId] ?? '' }] : [];
        });
    }
    saveShirt() {
        return this.act('jersey', { ...this.jersey, divisionId: this.shirtTeam?.id, placements: this.shirtDraft });
    }
    logoX(slot: string) {
        return slot === 'left' ? 42 : slot === 'right' ? 198 : slot === 'leftShoulder' ? 81 : slot === 'rightShoulder' ? 159 : 120;
    }
    logoY(slot: string) {
        return slot === 'chest' ? 130 : slot === 'bottom' ? 180 : slot.endsWith('Shoulder') ? 42 : 78;
    }
    facilityDisplay(i: number, name: string) {
        return this.state ? facilityName(this.state, i, name) : name;
    }
    scopeLabel(scope: string) {
        return scope === 'club' ? 'Organisation' : this.state?.divisions.find(d => d.id === scope)?.name ?? 'Ancienne division';
    }
    async uploadSponsorLogo(event: Event, brandId: string) {
        const file = (event.target as HTMLInputElement).files?.[0];
        if (!file) return;
        if (file.size > 130000 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
            this.error = 'Logo PNG, JPEG ou WebP de 130 Ko maximum';
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            void this.act('marketing-logo', { brandId, logo: String(reader.result) });
        };
        reader.readAsDataURL(file);
    }
    dealStatus(status: string) {
        return ({
            pending: 'En attente',
            offered: 'Proposition',
            counter: 'Contre-offre',
            refused: 'Refusé',
            active: 'Actif',
            repaid: 'Remboursé',
            expired: 'Terminé / expiré',
            cancelled: 'Retiré'
        } as Record<string, string>)[status] ?? status;
    }
    fundingPurposes = fundingPurposes;
    fundingPolicy = fundingPolicy;
    fundingPurpose = fundingPurposes[0];
    fundingAmount = 50000;
    fundingEquity = 20;
    fundingInvestor = 'seed';
    fundingMarket = 'GLOBAL';
    fundingTeam = '';
    fundingPlan = '';
    get investors() {
        return (this.state?.funding?.investors ?? []).filter(i => i.market === 'GLOBAL' || i.market === this.fundingMarket);
    }
    changeFundingMarket() {
        if (!this.investors.some(i => i.id === this.fundingInvestor) || this.investors.some(i => i.id === this.fundingInvestor && i.market === 'GLOBAL') && this.fundingMarket !== 'GLOBAL') this.fundingInvestor = this.investors.find(i => i.market === this.fundingMarket && i.capacity >= 5000)?.id ?? this.investors[0]?.id ?? '';
    }
    investorName(id: string) {
        return id === 'BOARD' ? 'Conseil de direction' : this.state?.funding?.investors.find(i => i.id === id)?.name ?? id;
    }
    get fundingValue() {
        return this.state ? fundingValuation(this.state) : 0;
    }
    get fundingOwner() {
        return this.state?.director?.role === 'owner';
    }
    get fundingBlocked() {
        const s = this.state;
        return !s?.funding || s.funding.deals.some(d => ['pending', 'offered', 'counter'].includes(d.status)) || s.day < s.funding.lastRequest + fundingPolicy.cooldownDays;
    }
    get myEquity() {
        return (this.state?.funding?.shareholders.find(h => h.id === 'SELF')?.bps ?? 0) / 100;
    }
    fundingStatus(status: string) {
        return ({
            pending: 'En attente',
            offered: 'Accord proposé',
            counter: 'Contre-proposition',
            refused: 'Refusé',
            funded: 'Fonds versés',
            cancelled: 'Retiré',
            expired: 'Expiré'
        } as Record<string, string>)[status] ?? status;
    }
    async requestFunding() {
        await this.act('funding-request', {
            purpose: this.fundingPurpose,
            amount: this.fundingAmount,
            equity: Math.round(this.fundingEquity * 100),
            investorId: this.fundingInvestor,
            market: this.fundingMarket,
            teamId: this.fundingTeam,
            plan: this.fundingPlan
        });
        if (!this.error) this.fundingPlan = '';
    }
    get financialReport() {
        return this.state ? financeForecast(this.state) : null;
    }
    slotFinancialReport(leagueId: string, country: string, amount: number, exclude?: string) {
        if (!this.state || !this.wd || !Number.isFinite(amount) || amount <= 0) return null;
        const league = findLeague(leagueId, this.wd.game, country);
        return league ? financeForecast(this.state, { teamId: this.wd.id, league, country, amount, exclude }) : null;
    }
    openFinanceHire() {
        this.navigate('Personnel');
        this.changeStaffScope(true);
        this.staffRole = 'Directeur financier';
    }
    get privateFinancialReport() {
        const c = this.slotDirectory.find(x => x.id === this.slotClubId);
        return c ? this.slotFinancialReport(c.league, c.country, this.privateAmount) : null;
    }
    get staffTeamId() {
        return this.staffAtHeadquarters ? '' : this.manageTeam;
    }
    get staffOptions() {
        return staffRoles.filter(r => this.staffAtHeadquarters ? ['Scout', 'Commercial', 'Directeur financier', 'Community Manager'].includes(r.id) : !['Commercial', 'Directeur financier', 'Community Manager'].includes(r.id));
    }
    get staffCandidates() {
        return this.state ? staffMarket(this.state, this.staffRole, this.staffTeamId) : [];
    }
    get staffMember() {
        return this.state?.staff.find(x => x.id === this.staffMemberId);
    }
    get staffCandidate() {
        return this.staffCandidates.find(x => x.id === this.staffCandidateId);
    }
    trackStaff(_i: number, c: StaffCandidate) {
        return c.id;
    }
    get coachCandidate() {
        return this.freeCoaches.find(c => c.id === this.worldCoachId);
    }
    get staffAtLocation() {
        return this.state?.staff.filter(x => (x.divisionId ?? '') === this.staffTeamId) ?? [];
    }
    get staffPayroll() {
        return this.staffAtLocation.reduce((n, x) => n + x.salary, 0);
    }
    get occupiedStaffRole() {
        return this.staffAtLocation.some(x => x.role === this.staffRole);
    }
    staffRoleLabel(role: string) {
        return role === 'Coach' ? 'Head coach' : staffRoles.find(x => x.id === role)?.label ?? role;
    }
    changeStaffScope(hq: boolean) {
        this.staffAtHeadquarters = hq;
        this.staffRole = hq ? 'Scout' : 'Assistant coach';
        this.staffCandidateId = '';
        this.staffMemberId = '';
    }
    selectStaffCandidate(c: StaffCandidate) {
        this.staffCandidateId = c.id;
        this.staffMemberId = '';
        this.staffSalary = c.salary;
        this.staffMonths = 12;
        this.error = '';
    }
    selectStaffMember(x: StaffMember) {
        this.staffMemberId = x.id ?? '';
        this.staffCandidateId = '';
        this.staffSalary = x.salary;
        this.staffMonths = 12;
    }
    get staffTerminationCost() {
        return this.state && this.staffMember ? staffIndemnity(this.state, this.staffMember) : 0;
    }
    async hireStaff() {
        if (!this.staffCandidate) return;
        await this.act('staff-hire', {
            id: this.staffCandidateId,
            role: this.staffRole,
            teamId: this.staffTeamId,
            salary: this.staffSalary,
            months: this.staffMonths
        });
        if (!this.error) this.staffCandidateId = '';
    }
    async staffContract(type: string) {
        if (!this.staffMember) return;
        await this.act(type, { id: this.staffMemberId, salary: this.staffSalary, months: this.staffMonths });
        if (!this.error) this.staffMemberId = '';
    }
    openHeadCoach(id: string) {
        if (!id) return;
        this.selectActiveTeam(id);
        this.changeWorldTeam(id);
        this.navigate('Marché des coachs');
    }
    themeGame = '0';
    manageTeam = '';
    coachAuthority = 'advice';
    budgetMonthly = 0;
    budgetMarket = 0;
    moveCountry = 'FR';
    moveLeague = '';
    moveAcquisition = false;
    confirmClose = false;
    scrimOpponent = '';
    scrimDay = 3;
    scrimFormat = 3;
    scrimFocus = 'collectif';
    overrideCoach = false;
    recruitView: RecruitmentView = 'detection';
    inviteDelay = 3;
    compareRole = 'Tous';
    compareSort = 'score';
    get recruitmentDates() {
        return this.state ? recruitmentCalendar(this.state, this.recruitTeam) : [];
    }
    get trialInvitations() {
        return this.state?.recruitment?.planning?.invitations.filter(i => i.teamId === this.recruitTeam).slice().reverse() ?? [];
    }
    get recruitmentRecommendations() {
        return this.state?.recruitment?.planning?.recommendations.filter(r => r.teamId === this.recruitTeam && r.status === 'new' && this.player(r.playerId)?.club === '').slice().reverse() ?? [];
    }
    get comparisonRoles() {
        return ['Tous', ...new Set(this.recruitWorkspace.interviewed.map(x => x.player.role))];
    }
    get comparisonRows() {
        return this.recruitWorkspace.interviewed.filter(x => this.compareRole === 'Tous' || x.player.role === this.compareRole).slice().sort((a, b) => this.compareSort === 'fit' ? b.fit - a.fit : this.compareSort === 'salary' ? a.player.salary - b.player.salary : b.score - a.score);
    }
    get preseasonEnd() {
        return this.state?.careerOptions?.firstSplitDay ?? 0;
    }
    get preseasonDays() {
        return Math.max(0, this.preseasonEnd - (this.state?.day ?? 0));
    }

    private recruitmentWorkspaceCache?: {
        state: State | null;
        team: string;
        value: ReturnType<typeof recruitmentWorkspace>
    };
    get recruitWorkspace() {
        if (!this.recruitmentWorkspaceCache || this.recruitmentWorkspaceCache.state !== this.state || this.recruitmentWorkspaceCache.team !== this.recruitTeam) this.recruitmentWorkspaceCache = { state: this.state, team: this.recruitTeam, value: recruitmentWorkspace(this.state, this.recruitTeam) };
        return this.recruitmentWorkspaceCache.value;
    }
    setRecruitView(view: RecruitmentView) {
        this.recruitView = view;
    }
    openTrialCandidate(p: Player) {
        this.selectCandidate(p);
        this.setRecruitView('tryouts');
        setTimeout(() => document.getElementById('trial-invite')?.scrollIntoView({ block: 'nearest' }), 0);
    }
    openRecruitInterview(p: Player) {
        this.selectCandidate(p);
        this.setRecruitView('interviews');
        setTimeout(() => document.getElementById('recruit-talk')?.scrollIntoView({ block: 'nearest' }), 0);
    }
    async retainFromDetection(p: Player) {
        const removing = this.groupSelection.includes(p.id);
        await this.toggleGroup(p);
        if (!this.error && !removing) this.setRecruitView('tryouts');
    }
    recruitTeam = '';
    candidateId = '';
    campaign = { role: 'Tous', minAge: 16, maxAge: 30, days: 7, capacity: 15, minScore: 0, localOnly: false };
    trial = { days: 3, focus: 'balanced', permission: false };
    coachName = '';
    coachSalary = 1500;
    talkTopic = 'project';
    meetingOther = '';
    meetingTopic = 'communication';
    recruitOffer = {
        schedule: 'full' as Schedule | undefined,
        project: {} as ProjectTerms,
        salary: 3000,
        months: 12,
        buyout: 100000,
        signing: 0,
        bonus: 0,
        fee: 0,
        promise: 'none'
    };
    projectOptions = projectOptions;
    groupDays = 2;
    groupOpponentId = '';
    get projectFee() {
        return projectCost(this.recruitOffer.project);
    }
    toggleProjectTerm(key: ProjectKey) {
        if (this.busy) return;
        this.recruitOffer = { ...this.recruitOffer, project: toggleProjectSelection(this.recruitOffer.project, key) };
    }
    get groupSelection() {
        return this.state?.recruitment?.groupSelection?.[this.recruitTeam] ?? [];
    }
    get groupSize() {
        return disciplines.find(g => g.id === this.recruitDivision?.game)?.size ?? 1;
    }
    get groupPlayers() {
        return this.groupSelection.map(id => this.player(id)).filter((p): p is Player => !!p);
    }
    get groupReports() {
        return this.state?.recruitment?.groups?.filter(g => g.teamId === this.recruitTeam).slice().reverse() ?? [];
    }
    private groupRivalCache: {
        state: State;
        teamId: string;
        rows: ReturnType<typeof groupOpponents>
    } | undefined;
    get groupRivals() {
        const s = this.state, d = this.recruitDivision;
        if (!s || !d) return [];
        if (this.groupRivalCache?.state !== s || this.groupRivalCache.teamId !== d.id) this.groupRivalCache = { state: s, teamId: d.id, rows: groupOpponents(s, d) };
        return this.groupRivalCache.rows;
    }
    openTryoutMail(m: InboxMessage) {
        const d = this.state?.divisions.find(d => d.id === m.data?.teamId);
        if (d) this.selectActiveTeam(d.id);
        this.navigate('Détections & essais');
        this.setRecruitView('tryouts');
        setTimeout(() => document.getElementById('group-history')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
    }
    get canStartGroup() {
        return this.groupPlayers.length === this.groupSize && this.groupPlayers.some(p => !p.club) && !!this.recruitCoach && !!this.groupOpponentId && !this.groupReports.some(g => g.status === 'active');
    }
    canSelectGroup(p: Player) {
        return this.state && this.recruitDivision && groupEligible(this.state, this.recruitDivision, p);
    }
    toggleGroup(p: Player) {
        return this.recruitAction('group-select', { id: p.id });
    }
    recruitContractOpen = false;
    private recruitDialog?: HTMLDialogElement;
    @ViewChild('recruitContractDialog') set recruitContractDialog(ref: ElementRef<HTMLDialogElement> | undefined) {
        this.recruitDialog = ref?.nativeElement;
        if (ref) {
            const dialog = ref.nativeElement;
            queueMicrotask(() => {
                if (this.recruitContractOpen && dialog.isConnected && !dialog.open) dialog.showModal();
            });
        }
    }
    closeRecruitContract() {
        if (!this.busy) {
            this.recruitDialog?.close();
            this.recruitContractOpen = false;
            this.error = '';
        }
    }
    cancelRecruitContract(event: Event) {
        event.preventDefault();
        this.closeRecruitContract();
    }
    contractCandidate(p: Player) {
        if (this.busy || p.club === 'SELF') return;
        this.selectCandidate(p);
        this.error = '';
        this.recruitContractOpen = true;
    }

    get registrationWindow() {
        return this.state && this.recruitDivision ? transferWindow(this.state, this.recruitDivision) : undefined;
    }
    get recruitDivision() {
        return this.state?.divisions.find(d => d.id === this.recruitTeam);
    }
    get recruitRoles() {
        return this.recruitDivision ? [...new Set(talentProfile(this.recruitDivision.game).roles)] : [];
    }
    get recruitPlayer() {
        return this.player(this.candidateId);
    }
    get recruitRoster() {
        return this.roster.filter(p => p.divisionId === this.recruitTeam);
    }
    get recruitCoach() {
        const d = this.recruitDivision;
        return this.state && d ? coachFor(this.state, d) : undefined;
    }
    get recruitConversation() {
        return this.state?.recruitment?.conversations.find(c => c.teamId === this.recruitTeam && c.playerId === this.candidateId);
    }
    get recruitCampaigns() {
        return visibleCampaigns(this.state, this.recruitTeam);
    }
    get recruitTrials() {
        return this.state?.recruitment?.trials.filter(t => t.teamId === this.recruitTeam).slice().reverse() ?? [];
    }
    get recruitNegotiations() {
        return this.state?.recruitment?.negotiations.filter(n => n.teamId === this.recruitTeam).slice().reverse() ?? [];
    }
    get recruitMeetings() {
        return this.state?.recruitment?.meetings.filter(m => m.teamId === this.recruitTeam).slice().reverse() ?? [];
    }
    get recruitInterest() {
        return this.state && this.recruitDivision && this.recruitPlayer && this.recruitPlayer.club !== 'SELF' ? recruitmentReport(this.state, this.recruitPlayer, { ...this.recruitOffer, divisionId: this.recruitTeam }) : null;
    }
    changeRecruitTeam() {
        this.recruitContractOpen = false;
        this.groupOpponentId = '';
        if (this.recruitDivision) this.themeGame = this.recruitDivision.game;
        this.candidateId = '';
        this.recruitFutureStart = 0;
        this.campaign.role = 'Tous';
        this.campaign.minAge = this.recruitDivision ? leagueOf(this.recruitDivision).age : 16;
        this.campaign.maxAge = 30;
        this.meetingOther = '';
    }
    openRecruit(p: Player, teamId?: string) {
        const d = this.state?.divisions.find(d => d.id === teamId && d.game === p.game) ?? this.state?.divisions.find(d => d.id === this.teamTarget && d.game === p.game) ?? this.state?.divisions.find(d => d.game === p.game);
        if (!d) return;
        this.selectActiveTeam(d.id);
        this.selectCandidate(p);
        this.navigate('Détections & essais');
        this.setRecruitView('interviews');
    }
    selectCandidate(p: Player) {
        this.candidateId = p.id;
        this.recruitFutureStart = 0;
        this.overrideCoach = false;
        this.recruitOffer = {
            schedule: 'full',
            project: {},
            salary: p.salary,
            months: 12,
            buyout: Math.max(p.buyout, 50000),
            signing: 0,
            bonus: 0,
            fee: p.buyout,
            promise: 'none'
        };
        this.trial.permission = false;
        this.meetingOther = '';
    }
    recruitAction(type: string, fields: any = {}) {
        return this.act(type, { teamId: this.recruitTeam, id: this.candidateId, ...fields });
    }
    useCounter(n: Negotiation) {
        const p = this.player(n.playerId);
        if (!p || !n.counter) return;
        this.selectCandidate(p);
        this.recruitOffer = { ...n.counter, schedule: n.counter.schedule ?? "full", project: { ...n.counter.project } };
        this.error = '';
        this.recruitContractOpen = true;
    }
    statusLabel(s: string) {
        return ({
            new: 'Nouvelle',
            shortlisted: 'Présélection',
            rejected: 'Refusée',
            trial: 'Essai',
            signed: 'Signé',
            pending: 'En attente',
            accepted: 'Acceptée',
            counter: 'Contre-proposition',
            refused: 'Refusée',
            expired: 'Expirée / retirée',
            active: 'En cours',
            complete: 'Terminé',
            cancelled: 'Annulé',
            open: 'Ouverte',
            decision: 'À décider',
            sold: 'Vendu',
            offered: 'Accord proposé',
            returned: 'De retour',
            answered: 'Réponse reçue',
            started: 'Essai démarré',
            retained: 'Retenue',
            dismissed: 'Écartée'
        } as Record<string, string>)[s] ?? s;
    }
    fullNavGroups = [
        { name: 'Carrière', items: [['♟', 'Ma carrière']] },
        {
            name: 'Mon club',
            items: [
                ['⌂', 'Accueil'],
                ['✉', 'Messagerie'],
                ['◷', 'Calendrier'],
                ['♜', 'Compétitions personnalisées'],
                ['◈', 'Divisions'],
                ['▤', 'Finances'],
                ['▶', 'Réseaux & streaming'],
                ['♡', 'Supporters'],
                ['♟', 'Personnel']
            ]
        },
        {
            name: 'Sportif',
            items: [
                ['▦', 'Effectifs'],
                ['◎', 'Direction sportive'],
                ['♟', 'Vestiaire'],
                ['▥', 'Entraînement'],
                ['⚑', 'Préparation des matchs'],
                ['♟', 'Académie'],
                ['▥', 'Charge & récupération'],
                ['✎', 'Conférences de presse'],
                ['↔', 'Scrims'],
                ['▦', 'Tactiques & relations'],
                ['⌖', 'International']
            ]
        },
        {
            name: 'Recrutement',
            items: [
                ['⇄', 'Mercato'],
                ['✓', 'Détections & essais'],
                ['⌕', 'Scouting'],
                ['↗', 'SoloQ / Ranked'],
                ['♟', 'Marché des coachs'],
                ['⇄', 'Marché mondial'],
                ['♟', 'Agences de joueurs'],
                ['⇄', 'Enchères de joueurs'],
                ['◷', 'Contrats futurs'],
                ['⇄', 'Prêts de joueurs']
            ]
        },
        {
            name: 'Univers & expansion',
            items: [
                ['◇', 'Opportunités'],
                ['◇', 'Ligues'],
                ['♜', 'Classements & palmarès'],
                ['◇', 'Marché des slots'],
                ['◎', 'Clubs concurrents'],
                ['◉', 'Profils'],
                ['⚙', 'Éditeur de données']
            ]
        },
        { name: 'Marque & locaux', items: [['▧', 'Maillots'], ['▣', 'Merchandising'], ['⌂', 'Gaming house']] }
    ];
    navOpen = new Set(['Mon club', 'Sportif']);
    status = 'stable';
    statusOptions = statuses;
    realClub = 'Karmine Corp';
    realRegion = 'EMEA';
    realSubregion = 'all';
    realSearch = '';
    ladderWorldwide = false;
    opportunityGame = '0';
    opportunityCountry = 'FR';
    futureStart = 0;
    recruitFutureStart = 0;
    gameEnabled = isEnabledGame;
    get allGameDefinitions() {
        return [...this.catalog.disciplines, ...(this.catalog.legacyDisciplines ?? [])];
    }
    get activeGames() {
        const ids = new Set(this.state?.divisions.map(d => d.game) ?? []);
        return this.allGameDefinitions.filter((g: any) => ids.has(g.id));
    }
    get realRegions() {
        return geographicRegions.filter(r => (this.catalog.realClubs ?? []).some((c: RealClub) => subregionFor(c.country)?.region === r.id));
    }
    get realSubregions() {
        return subregions.filter(r => r.region === this.realRegion && (this.catalog.realClubs ?? []).some((c: RealClub) => r.countries.includes(c.country)));
    }
    get realChoices(): RealClub[] {
        return (this.catalog.realClubs ?? []).filter((c: RealClub) => subregionFor(c.country)?.region === this.realRegion && (this.realSubregion === 'all' || subregionFor(c.country)?.id === this.realSubregion) && c.name.toLowerCase().includes(this.realSearch.toLowerCase())).sort((a: RealClub, b: RealClub) => a.name.localeCompare(b.name));
    }
    changeRealRegion(v: string) {
        this.realRegion = v;
        this.realSubregion = 'all';
        this.realSearch = '';
        this.realClub = this.realChoices[0]?.name ?? '';
    }
    changeRealSubregion(v: string) {
        this.realSubregion = v;
        this.realSearch = '';
        this.realClub = this.realChoices[0]?.name ?? '';
    }
    changeRealSearch(v: string) {
        this.realSearch = v;
        if (!this.realChoices.some(c => c.name === this.realClub)) this.realClub = this.realChoices[0]?.name ?? '';
    }
    realFlag = flag;
    get realSelection(): RealClub | undefined {
        return this.realChoices.find(x => x.name === this.realClub);
    }

    toggleNav(name: string) {
        if (this.navOpen.has(name)) this.navOpen.delete(name);
        else this.navOpen.add(name);
    }
    get unemployed() {
        return this.state?.director?.status === 'unemployed';
    }
    // Supporter relations, ticketing and individual brand agreements.
    fanView = 'audience';
    fanEventKind = 'meetup';
    fanEventDivision = '';
    fanEventCapacity = 100;
    fanEventPrice = 10;
    fanEventDays = 7;
    fanMembershipPrice = 5;
    ambassadorPlayer = '';
    ambassadorKind: 'club' | 'personal' = 'club';
    ambassadorSponsor = '';
    ambassadorBrand = '';
    ambassadorSearch = '';
    ambassadorMonths = 3;
    eventOptions = Object.entries(eventCatalog).map(([id, value]) => ({ id, ...value }));
    get fanExperience() { return this.state?.treasury?.fanExperience; }
    get publicRoster() {
        return this.roster.filter(p => p.until > (this.state?.day ?? 0)).map(p => ({ p, audience: this.publicProfile(p) })).sort((a,b) => b.audience.followers - a.audience.followers);
    }
    publicProfile(p: Player) { return playerAudience(this.state!, p); }
    get fanMarkets() {
        const totals = new Map<string, number>();
        for (const [key, count] of Object.entries(this.state?.treasury?.marketing?.audience ?? {})) {
            const cc = key.split(':')[0];
            totals.set(cc, (totals.get(cc) ?? 0) + count);
        }
        return [...totals].map(([country, fans]) => ({ country, fans })).sort((a,b) => b.fans-a.fans);
    }
    get fanDivisionId() { return this.state?.divisions.some(d => d.id === this.fanEventDivision) ? this.fanEventDivision : this.state?.divisions[0]?.id ?? ''; }
    get fanEventQuote() {
        if (!this.state) return null;
        try { return eventQuote(this.state, this.fanEventKind, this.fanDivisionId, this.fanEventCapacity, this.fanEventPrice); } catch { return null; }
    }
    get eventAvailable() {
        const f = this.fanExperience;
        return !!f && !f.events.some(e => e.status === 'planned') && this.state!.day >= f.lastEvent + 14;
    }
    eventName(kind: string) { return this.eventOptions.find(e => e.id === kind)?.label ?? kind; }
    get ambassadorSelected() { return this.roster.find(p => p.id === this.ambassadorPlayer); }
    get ambassadorSponsors() {
        const s = this.state, p = this.ambassadorSelected;
        if (!s || !p) return [];
        return (s.treasury?.sponsors ?? []).filter(x => x.status === 'active' && x.kind !== 'facility' && x.start <= s.day && x.end >= s.day + 33 && (x.scope === 'club' || x.scope === p.divisionId));
    }
    get ambassadorBrands() {
        const s = this.state, p = this.ambassadorSelected;
        if (!s || !p) return [];
        const market = subregionFor(p.nationality)?.id ?? 'GLOBAL';
        return this.brands.filter(b => brandAvailableInMarket(b, market) && brandMatchesSearch(b, this.ambassadorSearch) && this.publicProfile(p).followers >= ambassadorRequirement(b) && !ambassadorConflict(s,p,b.id,b.category)).sort((a,b) => a.name.localeCompare(b.name));
    }
    get ambassadorBrandSelected() {
        const id = this.ambassadorKind === 'club' ? this.ambassadorSponsors.find(x => x.id === this.ambassadorSponsor)?.brandId : this.ambassadorBrand;
        return this.brands.find(b => b.id === id);
    }
    get ambassadorMinimum() { return this.ambassadorBrandSelected ? ambassadorRequirement(this.ambassadorBrandSelected) : 0; }
    changeAmbassadorPlayer() { this.ambassadorSponsor = ''; this.ambassadorBrand = ''; }
    openFanPlayer(p: Player) {
        this.closeProfile(); this.navigate('Supporters'); this.fanView = 'ambassadors';
        this.ambassadorPlayer = p.id; this.changeAmbassadorPlayer();
    }
    platforms = platforms;
    streamingPlatforms = streamingPlatforms;
    mediaPlayer = '';
    mediaTeam = '';
    mediaPlatform: MediaTerms['platform'] = 'Twitch';
    mediaShare = 70;
    mediaMin = 0;
    mediaMax = 40;
    mediaHours = 20;
    performanceLoad = 'normal';
    performanceFocus = 'team';
    offerMediaEnabled = false;
    offerMedia: MediaTerms = { playerShare: 70, platform: 'Twitch', minHours: 0, maxHours: 40 };
    get mediaDivision() {
        return this.state?.divisions.find(d => d.id === this.mediaTeam) ?? this.state?.divisions[0];
    }
    get mediaRoster() {
        return this.roster.filter(p => p.divisionId === this.mediaDivision?.id);
    }
    get mediaSelected() {
        return this.mediaRoster.find(p => p.id === this.mediaPlayer);
    }
    get mediaCurrent() {
        return this.state && this.mediaSelected ? activeStream(this.state, this.mediaSelected) : undefined;
    }
    get mediaSuggested() {
        return this.mediaSelected ? mediaMinimum(this.mediaSelected) : 70;
    }
    changeMediaPlayer(id: string) {
        this.mediaPlayer = id;
        const c = this.mediaCurrent;
        this.mediaShare = c?.playerShare ?? this.mediaSuggested;
        this.mediaPlatform = c?.platform ?? 'Twitch';
        this.mediaMin = c?.minHours ?? 0;
        this.mediaMax = c?.maxHours ?? 40;
        this.mediaHours = c?.hours ?? 20;
    }
    changeMediaTeam(id: string) {
        this.mediaTeam = id;
        this.changeMediaPlayer('');
        const p = this.state && this.mediaDivision ? performancePlan(this.state, this.mediaDivision) : undefined;
        this.performanceLoad = p?.load ?? 'normal';
        this.performanceFocus = p?.focus ?? 'team';
    }
    streamFor(p: Player) {
        return this.state ? activeStream(this.state, p) : undefined;
    }
    playerFatigue(p: Player) {
        return this.state ? fatigue(this.state, p) : 0;
    }
    openCommunityHire() {
        this.navigate('Personnel');
        this.changeStaffScope(true);
        this.staffRole = 'Community Manager';
    }
    get socialManager() {
        return this.state ? communityManager(this.state) : undefined;
    }
    get socialConfig() {
        return this.state ? socialSettings(this.state) : { enabled: true, strategy: 'regular' };
    }
    get socialAutoActive() {
        return !!this.state && socialAutomationActive(this.state);
    }
    setSocialAutomation(enabled: boolean, strategy: string) {
        this.act('social-automation', { enabled, strategy });
    }
    get socialTotals() {
        return this.mediaChannels.reduce((a, c) => ({ followers: a.followers + c.followers, posts: a.posts + c.posts, views: a.views + c.views }), { followers: 0, posts: 0, views: 0 });
    }
    get socialRemaining() {
        return this.state ? dailySocialPlatforms(this.state).length : 0;
    }
    get mediaChannels() {
        const s = this.state;
        if (!s) return [];
        return platforms.map(platform => ({
            platform,
            ...(s.community?.channels[s.name + ':' + (s.director?.started ?? 1) + ':' + platform] ?? { followers: 0, posts: 0, views: 0, last: 0 })
        }));
    }
    get competitionRows() {
        return this.state?.divisions.filter(d => !this.calendarTeam || d.id === this.calendarTeam).map(d => ({
            name: this.teamDisplay(d.name, d.id),
            league: this.league(d).name,
            table: competitionTable(this.state!, d),
            schedule: competitionSchedule(this.state!, d)
        })) ?? [];
    }
    get replayFamily() {
        return this.matchDetail ? disciplines.find(g => g.id === this.matchDetail!.game)?.family ?? '' : ' ';
    }
    get replayModel() {
        return this.matchDetail ? gameModel(this.matchDetail.game).label : '';
    }
    private replayCache?: {
        match: Match;
        step: number;
        family: string;
        frame: ReturnType<typeof replayFrame>
    };
    get replayFrame() {
        const match = this.matchDetail;
        if (!match) {
            this.replayCache = undefined;
            return null;
        }
        const family = this.replayFamily, step = this.replayStep, cache = this.replayCache;
        if (cache?.match === match && cache.step === step && cache.family === family) return cache.frame;
        const frame = replayFrame(match, step, family);
        this.replayCache = { match, step, family, frame };
        return frame;
    }
    replayTimer: ReturnType<typeof setInterval> | undefined;
    replaySpeed = 700;
    stopReplay() {
        if (this.replayTimer !== undefined) {
            clearInterval(this.replayTimer);
            this.replayTimer = undefined;
        }
    }
    toggleReplay() {
        if (this.replayTimer !== undefined) {
            this.stopReplay();
            return;
        }
        if (this.replayStep >= this.replayCount - 1) this.replayStep = 0;
        this.replayTimer = setInterval(() => {
            if (this.tab !== 'Calendrier' || this.replayStep >= this.replayCount - 1) {
                this.stopReplay();
                return;
            }
            this.replayMove(1);
        }, this.replaySpeed);
    }
    get replayEvent() {
        return this.matchDetail?.timeline?.[this.replayStep];
    }
    get replayCount() {
        return this.matchDetail?.timeline?.length ?? 0;
    }
    replayMove(delta: number) {
        this.replayStep = Math.max(0, Math.min(this.replayCount - 1, this.replayStep + delta));
    }
    get replayHome() {
        return this.replayEvent?.team === this.matchDetail?.home;
    }
    get replayAway() {
        return this.replayEvent?.team === this.matchDetail?.away;
    }
    get replayHomeCount() {
        return this.matchDetail?.timeline?.slice(0, this.replayStep + 1).filter(e => e.team === this.matchDetail?.home).length ?? 0;
    }
    get replayAwayCount() {
        return this.matchDetail?.timeline?.slice(0, this.replayStep + 1).filter(e => e.team === this.matchDetail?.away).length ?? 0;
    }
    get navGroups() {
        return this.unemployed ? [{ name: 'Carrière', items: [['♟', 'Ma carrière'], ['✉', 'Messagerie']] }] : this.fullNavGroups;
    }
    get jobsAvailable() {
        return this.state && this.canApproach ? jobClubs(this.state).filter(c => (this.jobTier === 'all' || String(c.tier) === this.jobTier) && (!this.jobSearch || c.name.toLowerCase().includes(this.jobSearch.toLowerCase()))).slice(0, 100) : [];
    }
    jobStatus(status: string) {
        return ({
            pending: 'En cours',
            offered: 'Proposition reçue',
            refused: 'Refusée',
            accepted: 'Acceptée',
            scheduled: 'Signée pour la fin du mandat',
            expired: 'Expirée'
        } as Record<string, string>)[status] ?? status;
    }
    @HostListener('document:keydown', ['$event'])
    handlePageSearch(event: KeyboardEvent) {
        if (!this.state || event.defaultPrevented || document.querySelector('dialog[open],[aria-modal="true"]')) return;
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            this.mobileNavOpen = true;
            requestAnimationFrame(() => {
                const input = document.querySelector<HTMLInputElement>('.nav-search input');
                input?.focus();
                input?.select();
            });
        }
    }
    navigate(tab: string) {
        this.mobileNavOpen = false;
        this.recruitContractOpen = false;
        this.stopReplay();
        if (this.unemployed && !['Ma carrière', 'Messagerie'].includes(tab)) tab = 'Ma carrière';
        this.tab = tab;
        requestAnimationFrame(() => {
            if (this.tab !== tab) return;
            window.scrollTo({top:0, behavior:'instant'});
            document.getElementById('current-page')?.focus({preventScroll:true});
        });
        this.selected = null;
        if (tab === 'Effectifs') this.rosterView = 'roster';
        if (tab === 'Supporters') this.fanMembershipPrice = this.fanExperience?.membership.price ?? 5;
        if (tab === 'Calendrier') {
            this.changeCalendarTeam(this.manageTeam);
            this.calendarScope = 'club';
        }
        if (['Préparation des matchs', 'Académie', 'Conférences de presse', 'Prêts de joueurs'].includes(tab) && this.manageTeam) this.chooseSport(this.manageTeam);
        if (tab === 'Maillots') this.loadShirt(this.manageTeam);
        if (this.managed) this.themeGame = this.managed.game;
        const g = this.navGroups.find(g => g.items.some(t => t[1] === tab));
        if (g) this.navOpen.add(g.name);
        if (tab === 'SoloQ / Ranked' && !this.ladderWorldwide && !this.activeGames.some((g: any) => g.id === this.ladderGame)) {
            this.ladderGame = this.activeGames[0]?.id ?? '';
            this.resetLadder();
        }
    }
    get currentTeamId() {
        return this.manageTeam;
    }
    selectActiveTeam(id: string) {
        const d = this.state?.divisions.find(d => d.id === id);
        if (!d) return;
        this.manageTeam = id;
        this.lockerPlayer = '';
        this.lockerFirst = '';
        this.lockerSecond = '';
        this.agencyRole = '';
        this.auctionPlayer = '';
        this.outPlayer = '';
        this.outBorrower = '';
        this.staffCandidateId = '';
        this.staffMemberId = '';
        this.resetManagement();
        this.recruitTeam = id;
        this.changeRecruitTeam();
        this.changeWorldTeam(id);
        this.setTrainingTeam(id);
        this.chooseSport(id);
        this.changeMediaTeam(id);
        this.loadShirt(id);
        this.teamTarget = id;
        this.calendarTeam = d.id;
        this.matchId = '';
        this.replayStep = 0;
        this.filter = d.game;
        this.marketRole = '';
        this.marketPage = 0;
        this.ladderGame = d.game;
        this.resetLadder();
        this.themeGame = d.game;
        this.selected = null;
        this.futureStart = 0;
        this.recruitFutureStart = 0;
    }
    get opportunityLeagues() {
        return options(this.opportunityGame, this.opportunityCountry);
    }
    get openOpportunities() {
        return this.opportunityLeagues.filter(l => l.access === 'open' && l.next);
    }
    get slotOpportunities() {
        return this.opportunityLeagues.filter(l => l.access === 'partner' && l.slotPrice > 0);
    }
    get marketOpportunities() {
        return this.state?.world?.slots.filter(x => x.game === this.opportunityGame && x.status === 'open' && x.seller !== 'SELF' && this.opportunityLeagues.some(l => l.id === x.league)) ?? [];
    }
    openSlotListing(id: string) {
        const x = this.marketOpportunities.find(x => x.id === id);
        if (!x) return;
        const d = this.state?.divisions.find(d => d.game === x.game && d.league !== x.league);
        if (d) {
            this.selectActiveTeam(d.id);
            this.navigate('Marché des slots');
            this.chooseWorldSlot(id);
        } else {
            this.prepExpansion('');
        }
    }
    openOpportunityDirectory(league: string) {
        const d = this.state?.divisions.find(d => d.game === this.opportunityGame && d.league !== league);
        if (d) return this.openSlotDirectory(d.id, league);
        this.prepExpansion('');
        return undefined;
    }
    get openTeams() {
        return this.state?.divisions.filter(d => d.game === this.opportunityGame && d.country === this.opportunityCountry && qualifierTargets(d).length > 0) ?? [];
    }
    qualifierTargets = qualifierTargets;
    get nextOpen() {
        return this.state ? openDate(this.state) : 1;
    }
    get openEntries() {
        return this.state?.careerOptions?.opens.slice().reverse() ?? [];
    }
    reopenFuture(id: string, team: string, start: number) {
        const p = this.player(id);
        if (!p) return;
        this.navigate(p.club === 'SELF' ? 'Effectifs' : 'Mercato');
        this.choose(p);
        this.teamTarget = team;
        this.futureStart = this.futureDatesFor(team).includes(start) ? start : 0;
    }
    get futureDeals() {
        return this.state?.careerOptions?.future.slice().reverse() ?? [];
    }
    futureLabel(v: string) {
        return ({
            pending: 'En attente',
            accepted: 'Accord à confirmer',
            committed: 'Signé · arrivée future',
            signed: 'Arrivé',
            counter: 'À renégocier',
            refused: 'Refusé',
            cancelled: 'Annulé',
            registered: 'Inscrit',
            qualified: 'Qualifié',
            eliminated: 'Éliminé'
        } as Record<string, string>)[v] ?? v;
    }
    futureDatesFor(id: string) {
        const d = this.state?.divisions.find(x => x.id === id);
        return this.state && d ? futureDates(this.state, d) : [];
    }
    prepExpansion(league: string) {
        this.game = this.opportunityGame;
        this.expansionCountry = this.opportunityCountry;
        this.expansionLeague = this.slotOpportunities.some(l => l.id === league) ? '' : league;
        this.expansionName = '';
        this.acquisition = false;
        this.navigate('Divisions');
        setTimeout(() => document.getElementById('expansion-form')?.scrollIntoView({ block: 'start' }), 0);
    }
    setLadderScope(all: boolean) {
        this.ladderWorldwide = all;
        if (all && !this.ladderGame) this.ladderGame = this.catalog.disciplines[0]?.id ?? '';
        if (!all && !this.activeGames.some((g: any) => g.id === this.ladderGame)) this.ladderGame = this.activeGames[0]?.id ?? '';
        this.resetLadder();
    }
    get ladderGames() {
        return this.ladderWorldwide ? [...this.catalog.disciplines, ...this.activeGames.filter((g: any) => !isEnabledGame(g.id))] : this.activeGames;
    }
    async submitRecruit() {
        if (this.busy) return;
        if (this.recruitFutureStart) {
            if (this.projectFee || this.recruitOffer.project.higherLeague || (this.recruitOffer.schedule && this.recruitOffer.schedule !== 'full')) {
                this.error = 'Les engagements et horaires aménagés sont disponibles uniquement pour une signature immédiate.';
                return;
            }
            await this.act('future-offer', { teamId: this.recruitTeam, id: this.candidateId, start: this.recruitFutureStart, ...this.recruitOffer });
            if (!this.error) this.navigate('Contrats futurs');
            return;
        }
        await this.recruitAction('negotiate', this.recruitOffer);
        if (!this.error) {
            this.closeRecruitContract();
            this.setRecruitView('interviews');
        }
    }

    coachCampaign() {
        const d = this.managed, p = this.managedPlan;
        if (!d || !p) return;
        this.recruitTeam = d.id;
        this.changeRecruitTeam();
        this.campaign = { ...this.campaign, role: p.role, minAge: leagueOf(d).age, maxAge: p.maxAge, localOnly: p.local };
        this.tab = 'Détections & essais';
    }
    private lockerCache?: {
        state: State;
        teamId: string;
        view: ReturnType<typeof lockerView>
    };
    get locker() {
        const s = this.state, d = this.managed;
        if (!s || !d) return undefined;
        if (this.lockerCache?.state === s && this.lockerCache.teamId === d.id) return this.lockerCache.view;
        const view = lockerView(s, d);
        this.lockerCache = { state: s, teamId: d.id, view };
        return view;
    }
    lockerPlayer = '';
    lockerTopic = 'support';
    lockerFirst = '';
    lockerSecond = '';
    get lockerMember() {
        return this.locker?.members.find(m => m.player.id === this.lockerPlayer);
    }
    traits(p: Player) {
        return personalityTraits(p);
    }
    lockerNames(ids: string[]) {
        return ids.map(id => this.player(id)?.name ?? id).join(', ');
    }
    lockerAct(type: string, fields: any = {}) {
        return this.act(type, { teamId: this.manageTeam, ...fields });
    }
    get managed() {
        return this.state?.divisions.find(d => d.id === this.manageTeam);
    }
    get managedBudget() {
        return this.state?.management?.budgets[this.manageTeam];
    }
    get managedCoach() {
        return this.state && this.managed ? coachFor(this.state, this.managed) : undefined;
    }
    get managedPlan() {
        return this.state && this.managed && this.managedCoach ? coachPlan(this.state, this.managed) : null;
    }
    get managedPayroll() {
        return this.state && this.managed ? teamPayroll(this.state, this.managed) : 0;
    }
    get managedScrims() {
        return this.state?.management?.scrims.filter(x => x.teamId === this.manageTeam).slice().reverse() ?? [];
    }
    get opponents() {
        return this.managed ? scrimOpponents(this.managed, this.state ?? undefined) : [];
    }
    get scrimAvailability() {
        const s = this.state, d = this.managed;
        return s && d ? scrimReadiness(s, d, this.allGameDefinitions.find((g: any) => g.id === d.game)?.size ?? 5) : undefined;
    }
    get moveLeagues() {
        return this.managed ? options(this.managed.game, this.moveCountry).filter(l => !(l.access === 'partner' && l.slotPrice > 0 && l.id !== this.managed?.league)) : [];
    }
    get destination() {
        return this.moveLeagues.find(l => l.id === this.moveLeague);
    }
    get moveCost() {
        return this.managed && this.destination ? relocationCost(this.managed, this.destination, this.moveCountry) : 0;
    }
    get closeCost() {
        return this.state && this.managed ? closureCost(this.state, this.managed) : 0;
    }
    get moveBlocked() {
        return !!(this.state && this.managed && this.destination && (leagueConflict(this.state, this.destination, this.manageTeam) || (this.managed.league !== this.destination.id && !canAcquire(this.destination, this.moveAcquisition)) || (this.managed.country === this.moveCountry && this.managed.league === this.destination.id)));
    }
    get decisions() {
        return this.state?.management?.decisions.filter(x => x.teamId === this.manageTeam).slice().reverse() ?? [];
    }
    get suggestedPlayers() {
        const plan = this.managedPlan, d = this.managed, s = this.state;
        if (!plan || !d || !s) return [];
        return s.players.filter(p => p.game === d.game && p.club !== 'SELF' && (plan.role === 'Tous' || p.role === plan.role) && age(s, p) >= leagueOf(d).age && age(s, p) <= plan.maxAge && (!plan.local || isLocal(p, leagueOf(d)))).sort((a, b) => (b.ladder?.score ?? 0) - (a.ladder?.score ?? 0)).slice(0, 8);
    }
    get candidateOpinion() {
        return this.state && this.recruitDivision && this.recruitPlayer ? coachOpinion(this.state, this.recruitDivision, this.recruitPlayer) : null;
    }
    get selectedOpinion() {
        const d = this.state?.divisions.find(d => d.id === this.teamTarget);
        return this.state && d && this.selected && this.selected.club !== 'SELF' ? coachOpinion(this.state, d, this.selected) : null;
    }
    resetManagement() {
        const d = this.managed, b = this.managedBudget;
        this.budgetMonthly = b?.monthly ?? 0;
        this.budgetMarket = b?.market ?? 0;
        this.coachAuthority = this.managedPlan?.authority ?? 'advice';
        this.moveCountry = d?.country ?? 'FR';
        this.moveLeague = '';
        this.moveAcquisition = false;
        this.confirmClose = false;
        this.scrimOpponent = '';
        this.scrimDay = (this.state?.day ?? 1) + 2;
        if (d) this.themeGame = d.game;
    }
    async teamAction(type: string, fields: any = {}) {
        await this.act(type, { teamId: this.manageTeam, ...fields });
        if (type === 'team-move' || type === 'team-close') this.resetManagement();
    }
    manage(d: Division, tab = 'Direction sportive') {
        this.selectActiveTeam(d.id);
        this.navigate(tab);
    }
    selectTheme(id: string) {
        if (!this.state || this.activeGames.some((g: any) => g.id === id)) this.themeGame = id;
    }
    get theme() {
        const g = this.allGameDefinitions.find((g: any) => g.id === this.themeGame);
        const specific: Record<string, [string, string, string, string]> = {
            '0': ['#e6bd77', '#123b4e', '#14232f', 'MOBA / STRATÉGIE'],
            '1': ['#ee886a', '#4d2526', '#2b1d25', 'MOBA / STRATÉGIE'],
            '6': ['#f4b65b', '#383c3b', '#282b2a', 'FPS / TACTIQUE'],
            '7': ['#ff7484', '#38202a', '#2e1d29', 'FPS / TACTIQUE'],
            '8': ['#77c6fa', '#223c50', '#1d2735', 'FPS / TACTIQUE'],
            '21': ['#65b9ff', '#193b62', '#192b44', 'SPORT / ARÈNE'],
            '15': ['#b19bff', '#34245f', '#25203f', 'BATTLE ROYALE'],
            '16': ['#fa9b7a', '#4c292b', '#2d2026', 'BATTLE ROYALE'],
            '10': ['#f8b86d', '#4a3830', '#27252d', 'FPS / ÉQUIPE'],
            '29': ['#ff8792', '#3f2636', '#28202e', 'SIMULATION / COURSE']
        };
        const families: Record<string, [string, string, string, string]> = {
            MOBA: ['#82d1b3', '#1c4641', '#1c3135', 'MOBA'],
            FPS: ['#9cc9e8', '#293c4b', '#202c3b', 'FPS'],
            BR: ['#d4abfa', '#42325c', '#2b243b', 'BATTLE ROYALE'],
            SPORT: ['#82d4f5', '#21435a', '#1a2e3b', 'SPORT'],
            RACE: ['#ffaf86', '#50352d', '#2d2528', 'COURSE'],
            FIGHT: ['#ff9fc5', '#4a2946', '#302039', 'COMBAT'],
            STRATEGY: ['#ddc590', '#484232', '#302e28', 'STRATÉGIE'],
            SKILL: ['#8bdac8', '#244b4b', '#1d333a', 'PERFORMANCE']
        };
        const v = specific[this.themeGame] ?? families[g?.family] ?? ['#a99bff', '#332956', '#28243b', 'DIRECTION'];
        const hue = (Number(this.themeGame) * 137.508 + 178) % 360;
        return {
            accent: !this.themeGame ? v[0] : specific[this.themeGame] ? v[0] : `hsl(${hue} 72% 77%)`,
            glow: specific[this.themeGame] ? v[1] : `hsl(${hue} 35% 20%)`,
            panel: specific[this.themeGame] ? v[2] : `hsl(${hue} 22% 15%)`,
            label: v[3],
            family: g?.family ?? 'MOBA',
            name: g?.name ?? 'Organisation'
        };
    }
    worldTeam = '';
    worldCoachId = '';
    worldSalary = 3000;
    worldMonths = 12;
    worldClubId = '';
    worldSearch = '';
    worldPlayerId = '';
    worldFee = 0;
    worldBidSalary = 3000;
    worldSlotId = '';
    worldSlotAmount = 1000000;
    worldStyle = 'équilibré';
    worldLineup: string[] = [];
    worldFirst = '';
    worldSecond = '';
    worldStyles = ['collectif', 'mécanique', 'équilibré', 'agressif', 'contrôle'];
    get wd() {
        return this.state?.divisions.find(d => d.id === this.worldTeam) ?? this.state?.divisions[0];
    }
    get wc() {
        return this.state?.world?.coaches.find(c => c.club === 'SELF' && c.teamId === this.wd?.id);
    }
    get freeCoaches() {
        return this.state?.world?.coaches.filter(c => !c.club && c.game === this.wd?.game) ?? [];
    }
    organizationName(c: {name: string; game: string; league: string; nameKind?: string}) {
        return c.nameKind === 'custom' ? null : organizationForTeam(c.name, c.game, c.league);
    }
    get worldClubs() {
        const query = this.worldSearch.trim().toLowerCase();
        return this.state?.world?.clubs.filter(c => c.game === this.wd?.game && (!query || `${c.name} ${this.organizationName(c) ?? ''} ${this.worldLeague(c.league, c.game, c.country)}`.toLowerCase().includes(query))) ?? [];
    }
    get worldClubHistory() {
        return this.state?.generation?.clubs[this.worldClubId] ?? [];
    }
    get worldClub() {
        return this.state?.world?.clubs.find(c => c.id === this.worldClubId);
    }
    get clubRoster() {
        return this.state?.players.filter(p => p.club === this.worldClubId && !!this.worldClubId) ?? [];
    }
    get wr() {
        return this.roster.filter(p => this.teamLabel(p) === this.wd?.name && (!p.divisionId || p.divisionId === this.wd?.id));
    }
    get firstTeamRoster() {
        return this.wr.filter(p => squadLevel(p) === 'first');
    }
    readonly motives = motives;
    transferOfferFilter: 'all' | 'incoming' | 'outgoing' = 'all';
    transferActiveOnly = true;
    get clubTransferOffers() {
        return clubTransferOffers(this.state?.world?.bids ?? [], this.state?.day ?? 0, this.transferOfferFilter, this.transferActiveOnly);
    }
    get worldPlayers() {
        return this.state?.players.filter(p => p.game === this.wd?.game && p.club && p.club !== 'SELF' && (!this.worldSearch || p.name.toLowerCase().includes(this.worldSearch.toLowerCase()))).slice(0, 100) ?? [];
    }
    get wPlayer() {
        return this.player(this.worldPlayerId);
    }
    get wAgent() {
        return this.state && this.wPlayer ? agentFor(this.state, this.wPlayer) : null;
    }
    get worldSlots() {
        return this.state?.world?.slots.filter(x => x.game === this.wd?.game && x.mode !== 'private').slice().reverse() ?? [];
    }
    slotLeague = '';
    slotClubId = '';
    privateAmount = 0;
    selectedDealId = '';
    counterAmount = 0;
    saleAsk = 1000000;
    get slotLeagues() {
        return (this.catalog.leagues ?? []).filter((l: any) => l.game === this.wd?.game && l.access === 'partner' && l.slotPrice > 0);
    }
    get slotDirectory() {
        return this.state?.world?.clubs.filter(c => c.active && c.game === this.wd?.game && c.league === this.slotLeague) ?? [];
    }
    get slotDeals() {
        return this.state?.world?.slotNegotiations?.filter(n => n.teamId === this.wd?.id).slice().reverse() ?? [];
    }
    get selectedDeal() {
        return this.slotDeals.find(n => n.id === this.selectedDealId);
    }
    get selectedListing() {
        return this.worldSlots.find(x => x.id === this.worldSlotId);
    }
    slotStatus(status: string) {
        return ({
            open: 'Enchères ouvertes',
            'pending-approval': 'Validation en attente',
            sold: 'Cédée',
            rejected: 'Non attribuée',
            pending: 'Réponse attendue',
            counter: 'Contre-proposition',
            accepted: 'Accord de principe',
            confirmed: 'Accord confirmé',
            refused: 'Refusée',
            expired: 'Expirée',
            cancelled: 'Annulée'
        } as Record<string, string>)[status] ?? status;
    }
    highestBid(x: {
        bids: {
            amount: number
        }[]
    }) {
        return Math.max(0, ...x.bids.map(b => b.amount));
    }
    minSlotBid(x: {
        ask: number;
        bids: {
            amount: number
        }[]
    }) {
        return Math.max(x.ask, this.highestBid(x) ? this.highestBid(x) + 10000 : 0);
    }
    isSelling(id: string) {
        return this.state?.world?.slots.some(x => x.seller === id && ['open', 'pending-approval'].includes(x.status)) ?? false;
    }
    chooseDeal(n: SlotNegotiation) {
        this.selectedDealId = n.id;
        this.counterAmount = n.counter || n.offer;
    }
    async openSlotDirectory(teamId: string, league: string) {
        this.selectActiveTeam(teamId);
        this.changeWorldTeam(teamId);
        this.navigate('Marché des slots');
        this.slotLeague = league;
        this.slotClubId = '';
        await this.worldAction('slot-directory', { league });
    }
    async loadSlotDirectory() {
        this.slotClubId = '';
        if (this.slotLeague) await this.worldAction('slot-directory', { league: this.slotLeague });
    }
    async contactSlot() {
        if (!this.slotClubId) return;
        await this.worldAction('slot-contact', { id: this.slotClubId, amount: this.privateAmount });
        if (!this.error && this.slotDeals[0]) this.chooseDeal(this.slotDeals[0]);
    }

    get worldRelations() {
        return Object.values(this.state?.world?.relations ?? {}).filter(x => x.teamId === this.wd?.id && this.wr.some(p => p.id === x.a) && this.wr.some(p => p.id === x.b));
    }
    get worldRequests() {
        return this.state?.world?.requests.filter(x => x.teamId === this.wd?.id) ?? [];
    }
    get countryData() {
        return countryProfile(this.wd?.country ?? 'FR');
    }
    changeWorldTeam(id: string) {
        this.worldTeam = id;
        this.worldCoachId = '';
        this.worldPlayerId = '';
        this.worldSlotId = '';
        this.slotLeague = '';
        this.slotClubId = '';
        this.selectedDealId = '';
        this.privateAmount = 0;
        this.worldClubId = '';
        this.worldFirst = '';
        this.worldSecond = '';
        this.worldStyle = this.state?.world?.tactics[id]?.style ?? 'équilibré';
        this.worldLineup = [...(this.state?.world?.tactics[id]?.lineup ?? [])];
        if (this.wd) this.themeGame = this.wd.game;
    }
    worldAction(type: string, fields: any = {}) {
        return this.act(type, { teamId: this.wd?.id, ...fields });
    }
    chooseWorldCoach(id: string) {
        this.error = '';
        this.worldCoachId = id;
        this.worldMonths = 12;
        this.worldSalary = this.freeCoaches.find(c => c.id === id)?.salary ?? 3000;
    }
    chooseWorldPlayer(id: string) {
        this.worldPlayerId = id;
        const p = this.player(id);
        this.worldFee = p ? Math.ceil(p.buyout * .85) : 0;
        this.worldBidSalary = p?.salary ?? 3000;
    }
    chooseWorldSlot(id: string) {
        this.worldSlotId = id;
        const x = this.worldSlots.find(x => x.id === id);
        this.worldSlotAmount = x ? this.minSlotBid(x) : 1000000;
    }
    clubName(id: string) {
        return id === 'SELF' ? this.commercialName : this.state?.world?.clubs.find(c => c.id === id)?.name ?? id;
    }
    worldLeague(id: string, game: string, cc: string) {
        return findLeague(id, game, cc)?.name ?? id;
    }
    toggleStarter(id: string, on: boolean) {
        this.worldLineup = on ? [...new Set([...this.worldLineup, id])] : this.worldLineup.filter(x => x !== id);
    }
    permit(p: Player) {
        return this.state?.world?.permits.find(x => x.playerId === p.id && x.country === this.wd?.country);
    }
    visaNeeded(p: Player) {
        return this.wd ? needsPermit(p, this.wd.country) : false;
    }
    visaOK(p: Player) {
        return this.state && this.wd ? visaEligible(this.state, p, this.wd) : false;
    }
    lang(p: Player) {
        return this.wd ? languageFit(p, this.wd) : 0;
    }
    statEntries(stats: Record<string, number>) {
        return Object.entries(stats);
    }

    featuredGames = ['0', '6', '7', '21', '15', '1'];
    artwork = gameArtwork;
    wordmark = isWordmark;
    failedArt = new Set<string>();
    art(id: string) {
        return this.failedArt.has(id) ? '' : this.artwork(id);
    }
    artError(id: string) {
        this.failedArt.add(id);
    }
    get unread() {
        return this.state?.season?.inbox.filter(m => !m.read).length ?? 0;
    }
    get calendarUpcoming() {
        return this.state ? [
            ...this.state.divisions.flatMap(d => fixtures(this.state!, d).map(f => ({ ...f, team: this.teamDisplay(d.name, d.id), game: d.game, teamId: d.id }))),
            ...customFixtures(this.state)
        ].sort((a, b) => a.day - b.day) : [];
    }
    calendarTeam = '';
    calendarScope = 'club';
    matchId = '';
    replayStep = 0;
    get filteredFixtures() {
        return this.calendarUpcoming.filter(f => !this.calendarTeam || f.teamId === this.calendarTeam);
    }
    changeCalendarTeam(id: string) {
        this.stopReplay();
        this.calendarTeam = id;
        this.matchId = '';
        this.replayStep = 0;
    }
    get calendarMatches() {
        const ds = this.state?.divisions.filter(d => !this.calendarTeam || d.id === this.calendarTeam) ?? [];
        const ids = new Set(ds.map(d => d.id)), circuits = new Set(ds.map(d => d.league));
        return this.state?.season?.matches.filter(m => ids.has(m.home) || ids.has(m.away) || (this.calendarScope === 'league' && circuits.has(m.league))).slice().reverse().slice(0, 100) ?? [];
    }
    get matchDetail() {
        return this.state?.season?.matches.find(m => m.id === this.matchId);
    }
    showMatch(m: Match) {
        this.stopReplay();
        this.matchId = m.id;
        this.replayStep = 0;
        this.timelineSide = 'all';
        this.themeGame = m.game;
    }
    get inbox() {
        return this.state?.season?.inbox ?? [];
    }
    messageId = '';
    messageFilter = 'all';
    mailSearch = '';
    mailCategory = 'all';
    dashboardEdit = false;
    readonly widgetOptions = widgets;
    readonly widgetLabels: Record<Widget, string> = {
        metrics: 'Indicateurs',
        matches: 'Prochain match',
        objectives: 'Objectifs',
        news: 'Journal du club',
        actions: 'Actions à traiter',
        media: 'Actualités esport'
    };
    widgetVisible(w: Widget) {
        return !!this.state && visibleWidgets(this.state).includes(w);
    }
    get dashboardActions() {
        return Object.entries(this.navCounts).filter(([, n]) => n > 0);
    }
    get mediaFeed() {
        return this.state ? mediaStories(this.state) : [];
    }
    get mediaInterviews() {
        return this.mediaFeed.filter(x => x.kind === 'interview' && !x.answered && x.day >= (this.state?.day ?? 0) - 7);
    }
    get synergyList() {
        return this.state && this.sd ? synergyRows(this.state, this.sd) : [];
    }
    get scheduleAllowed() {
        return !!this.recruitDivision && leagueOf(this.recruitDivision).tier >= 3;
    }
    scheduleLabel(v?: Schedule) {
        return v === 'study' ? 'Études aménagées' : v === 'part' ? 'Temps partiel' : 'Temps plein';
    }
    mailKind(m: InboxMessage) {
        const t = m.text;
        return /sponsor|financ|trésorerie|crédit|banque|commercial/i.test(t) || ['treasury', 'finance-review', 'funding-reply'].includes(m.data?.kind ?? '') ? 'finance' : /recrut|détection|tryout|candidature|négociation|transfert|scouting/i.test(t) || m.data?.kind === 'tryout' ? 'recruitment' : /presse|journaliste/i.test(t) ? 'media' : 'other';
    }
    get inboxRows() {
        const q = this.mailSearch.trim().toLocaleLowerCase();
        return this.inbox.filter(m => (this.messageFilter === 'archived' ? m.archived : !m.archived && (this.messageFilter !== 'unread' || !m.read)) && (this.mailCategory === 'all' || this.mailKind(m) === this.mailCategory) && (!q || [m.text, this.message(m).sender, this.message(m).subject, this.message(m).body].some(x => x.toLocaleLowerCase().includes(q))));
    }
    async archiveMail(m: InboxMessage) {
        await this.act('experience-mail', { id: m.id, archived: !m.archived });
        if (!this.error) this.messageId = '';
    }

    get openedMessage() {
        return this.inbox.find(m => m.id === this.messageId);
    }
    message(m: InboxMessage) {
        const content = messageContent(m, this.state?.name ?? 'votre club');
        return { ...content, body: this.localText(content.body, m.country ?? this.currencyCountry) };
    }
    async openMessage(m: InboxMessage) {
        this.messageId = m.id;
        if (!m.read) await this.act('inbox-read', { id: m.id });
    }
    followMessage(m: InboxMessage) {
        if (!this.unemployed && m.text.startsWith('Candidature spontanée')) {
            this.openPendingPlayers();
            return;
        }
        if (!this.unemployed && /^Vestiaire :/i.test(m.text)) {
            if (m.data?.teamId) this.selectActiveTeam(m.data.teamId);
            this.navigate('Vestiaire');
            return;
        }
        if (!this.unemployed && /^Mercato :/i.test(m.text)) {
            this.navigate('Enchères de joueurs');
            if (/Agence /i.test(m.text)) {
                const id = m.text.match(/\[(agency-\d+)\]/)?.[1], x = this.state?.transferMarket?.agencyRequests?.find(x => x.id === id);
                if (x) this.selectActiveTeam(x.teamId);
                this.navigate('Agences de joueurs');
            } else if (/Agent de/i.test(m.text)) this.navigate('Marché mondial');
            else if (/prêt|Retour au club/i.test(m.text)) this.navigate('Prêts de joueurs');
            return;
        }
        if (!this.unemployed && /^Prêt de joueur :/i.test(m.text)) {
            this.navigate('Prêts de joueurs');
            return;
        }
        if (!this.unemployed && /^Académie :/i.test(m.text)) {
            this.navigate('Académie');
            return;
        }
        if (!this.unemployed && /^Conférence d’après-match/i.test(m.text)) {
            this.navigate('Conférences de presse');
            return;
        }
        if (m.data && ['finance-review', 'funding-reply', 'treasury'].includes(m.data.kind) && !this.unemployed) {
            this.financeTab = /campagne marketing|incident de réputation/i.test(m.text) ? 'marketing' : m.data.kind === 'funding-reply' ? 'capital' : m.data.kind === 'treasury' && /commercial|partenariat|sponsor/i.test(m.text) ? 'sponsors' : m.data.kind === 'treasury' ? 'bank' : 'overview';
            this.navigate('Finances');
            return;
        }
        if (this.unemployed || m.data && ['board-review', 'director-fired', 'director-contract', 'job-reply', 'job-hired'].includes(m.data.kind)) {
            this.navigate('Ma carrière');
            return;
        }
        const data = m.data;
        if (!data) {
            this.navigate('Marché des slots');
            return;
        }
        const deal = this.state?.world?.slotNegotiations?.find(n => n.id === data.dealId), x = this.state?.world?.slots.find(x => x.id === data.slotId);
        const d = this.state?.divisions.find(d => d.id === deal?.teamId) ?? this.state?.divisions.find(d => d.game === x?.game && d.league !== x?.league) ?? this.state?.divisions.find(d => d.game === x?.game);
        if (d) {
            this.selectActiveTeam(d.id);
            this.changeWorldTeam(d.id);
            this.navigate('Marché des slots');
            if (deal) this.chooseDeal(deal);
            else if (x && x.mode !== 'private') this.chooseWorldSlot(x.id);
        } else if (x) {
            this.opportunityGame = x.game;
            this.opportunityCountry = x.country;
            this.navigate('Opportunités');
        } else this.navigate('Marché des slots');
    }

    pressChoices = pressChoices;
    pressStance = 'honest';
    get availablePress() {
        return this.state && this.sd ? pressMatches(this.state, this.sd) : [];
    }
    get pressHistory() {
        return this.state?.season?.sport?.press?.filter(p => p.teamId === this.sd?.id).slice().reverse() ?? [];
    }
    auctionPlayer = '';
    auctionReserve = 1000;
    auctionSellOn = 10;
    outPlayer = '';
    outBorrower = '';
    outDays = 30;
    outFee = 0;
    outShare = 50;
    get transferOwn() {
        return this.state && this.managed ? this.state.players.filter(p => belongs(this.state!, p, this.managed!) && !reservedPlayer(this.state!, p.id) && !pendingSale(this.state!, p.id)) : [];
    }
    get auctions() {
        return this.state?.transferMarket?.auctions.filter(x => x.teamId === this.manageTeam && x.club === this.state?.name && x.mandate === (this.state?.director?.started ?? 1)).slice().reverse() ?? [];
    }
    get sellOnRows() {
        return this.state?.transferMarket?.sellOns.filter(x => x.club === this.state?.name && x.teamId === this.manageTeam) ?? [];
    }
    get outgoingLoans() {
        return this.state?.transferMarket?.outgoing.filter(x => x.teamId === this.manageTeam && x.club === this.state?.name && x.mandate === (this.state?.director?.started ?? 1)).slice().reverse() ?? [];
    }
    get outClubs() {
        const p = this.transferOwn.find(p => p.id === this.outPlayer);
        return this.state && p ? borrowerCandidates(this.state, p) : [];
    }
    get outSalary() {
        return this.transferOwn.find(p => p.id === this.outPlayer)?.salary ?? 0;
    }
    openAgentTerms(id: string) {
        const x = this.agentContacts.find(x => x.id === id && x.status === 'answered'), p = x && this.player(x.playerId);
        if (!x || !p) return;
        this.openRecruit(p, x.teamId);
        this.recruitOffer.salary = x.salary;
        this.recruitOffer.fee = x.fee;
        this.error = '';
        this.recruitContractOpen = true;
    }
    contactSelectedAgent(p: Player) {
        const d = this.state?.divisions.find(d => d.id === this.teamTarget);
        if (!d) return;
        this.selectActiveTeam(d.id);
        this.navigate('Marché mondial');
        this.chooseWorldPlayer(p.id);
        return this.worldAction('agent-contact', { id: p.id });
    }
    get agentContacts() {
        return this.state?.transferMarket?.contacts.filter(x => x.teamId === this.manageTeam && x.club === this.state?.name && x.mandate === (this.state?.director?.started ?? 1)).slice().reverse() ?? [];
    }
    auctionSelect(id: string) {
        this.auctionPlayer = id;
        const p = this.player(id);
        this.auctionReserve = Math.max(100, Math.ceil((p?.buyout ?? 1000) * .75));
    }
    openAuction(p: Player) {
        if (p.divisionId) this.selectActiveTeam(p.divisionId);
        this.navigate('Enchères de joueurs');
        this.auctionSelect(p.id);
    }
    requestAuction() {
        return this.act('player-auction-open', { teamId: this.manageTeam, id: this.auctionPlayer, reserve: this.auctionReserve, sellOn: this.auctionSellOn });
    }
    requestOutgoing() {
        return this.act('outloan-request', {
            teamId: this.manageTeam,
            id: this.outPlayer,
            borrower: this.outBorrower,
            days: this.outDays,
            fee: this.outFee,
            clubShare: this.outShare
        });
    }
    loanPlayer = '';
    loanDays = 30;
    loanFee = 500;
    loanSearch = '';
    get loanPool() {
        return this.state && this.sd ? loanCandidates(this.state, this.sd).filter(p => p.name.toLowerCase().includes(this.loanSearch.toLowerCase())).slice(0, 100) : [];
    }
    get loanRows() {
        return this.state?.season?.sport?.loans?.filter(l => l.teamId === this.sd?.id && l.club === this.state?.name && l.mandate === this.state?.director?.started).slice().reverse() ?? [];
    }
    get selectedLoanPlayer() {
        return this.loanPool.find(p => p.id === this.loanPlayer);
    }
    get loanSuggested() {
        return this.state && this.selectedLoanPlayer ? loanMinimum(this.state, this.selectedLoanPlayer, this.loanDays) : 0;
    }
    requestLoan() {
        if (this.sd && this.selectedLoanPlayer) return this.act('loan-request', { teamId: this.sd.id, id: this.loanPlayer, days: this.loanDays, fee: this.loanFee });
        return undefined;
    }
    sportStyles = sportStyles;
    academyPolicy = academyPolicy;
    sportTeam = '';
    sportStyle = 'équilibré';
    sportBan = '';
    sportPrefer = '';
    sportAuto = true;
    academyRole = '';
    get sd() {
        return this.state?.divisions.find(d => d.id === this.sportTeam) ?? this.state?.divisions[0];
    }
    get sportChoices() {
        return this.sd ? draftPool(this.sd.game) : [];
    }
    get sportRecommendation() {
        return this.state && this.sd ? recommendation(this.state, this.sd) : undefined;
    }
    get sportSaved() {
        return this.state && this.sd ? sportPlan(this.state, this.sd) : undefined;
    }
    get academyList() {
        return this.state && this.sd ? academyRows(this.state, this.sd) : [];
    }
    get academyRoles() {
        return this.sd ? [...new Set(academyTalent(this.sd.game).roles)] : [];
    }
    chooseSport(id: string) {
        this.sportTeam = id;
        this.academyRole = '';
        this.loanPlayer = '';
        const p = this.state?.season?.sport?.plans[id] ?? this.sportSaved;
        if (p) {
            this.sportStyle = p.style;
            this.sportBan = p.ban;
            this.sportPrefer = p.prefer;
            this.sportAuto = p.automatic;
        } else {
            this.sportStyle = 'équilibré';
            this.sportBan = '';
            this.sportPrefer = '';
            this.sportAuto = true;
        }
        if (this.sd) this.themeGame = this.sd.game;
    }
    applyCoachPlan() {
        const p = this.sportRecommendation;
        if (!p) return;
        this.sportStyle = p.style;
        this.sportBan = p.ban;
        this.sportPrefer = p.prefer;
        this.sportAuto = true;
    }
    saveSport() {
        if (this.sd) return this.act('sport-plan', { teamId: this.sd.id, style: this.sportStyle, ban: this.sportBan, prefer: this.sportPrefer, automatic: this.sportAuto });
        return undefined;
    }
    academyAge(p: Player) {
        return this.state ? age(this.state, p) : p.age;
    }
    academyIntake() {
        if (this.sd) return this.act('academy-intake', { teamId: this.sd.id, role: this.academyRole || this.academyRoles[0] });
        return undefined;
    }
    trainingPlans = trainingPlans;
    trainingTeam = '';
    trainingPlan = 'équilibré';
    trainingPlayer = '';
    trainingPick = '';
    get td() {
        return this.state?.divisions.find(d => d.id === this.trainingTeam) ?? this.state?.divisions[0];
    }
    get trainingRoster() {
        return this.roster.filter(p => p.divisionId === this.td?.id);
    }
    get tp() {
        return this.trainingRoster.find(p => p.id === this.trainingPlayer);
    }
    get trainingPool() {
        return this.tp ? pool(this.tp.game, this.tp.role) : [];
    }
    get trainingAttributes() {
        return this.state && this.tp ? Object.entries(attributes(this.state, this.tp).specialties) : [];
    }
    get trainingCurrent() {
        return this.td ? this.state?.season?.plans[this.td.id] ?? 'Non défini' : '—';
    }
    trainPick() {
        if (this.tp && this.td) return this.act('specialty', { teamId: this.td.id, id: this.tp.id, pick: this.trainingPick });
        return undefined;
    }
    setTrainingTeam(id: string) {
        this.trainingTeam = id;
        this.trainingPlayer = '';
        this.trainingPick = '';
        if (this.td) {
            this.themeGame = this.td.game;
            this.trainingPlan = this.state?.season?.plans[id] ?? 'équilibré';
        }
    }
    profileGame = '';
    profileType = 'player';
    profileSearch = '';
    profileId = '';
    get profileItems() {
        const s = this.state;
        if (!s) return [];
        const list = this.profileType === 'player' ? s.players.filter(p => p.game === (this.profileGame || this.themeGame)) : this.profileType === 'coach' ? (s.world?.coaches ?? []).filter(c => isEnabledGame(c.game) || this.activeGames.some((g: any) => g.id === c.game)) : this.profileType === 'club' ? (s.world?.clubs ?? []).filter(c => isEnabledGame(c.game) || this.activeGames.some((g: any) => g.id === c.game)) : s.world?.agents ?? [];
        return list.filter(p => p.name.toLowerCase().includes(this.profileSearch.toLowerCase())).slice(0, 150);
    }
    get pp() {
        return this.profileType === 'player' ? this.player(this.profileId) : undefined;
    }
    get pc() {
        return this.profileType === 'club' ? this.state?.world?.clubs.find(c => c.id === this.profileId) : undefined;
    }
    get pcoach() {
        return this.profileType === 'coach' ? this.state?.world?.coaches.find(c => c.id === this.profileId) : undefined;
    }
    get pa() {
        return this.profileType === 'agent' ? this.state?.world?.agents.find(c => c.id === this.profileId) : undefined;
    }
    get profileHistory() {
        return this.state?.season?.history[this.profileId] ?? [];
    }
    get profileStats() {
        if (!this.state || !this.pp) return [];
        const totals: Record<string, number> = {};
        let matches = 0;
        for (const m of this.state.season?.matches ?? []) {
            const p = m.players.find(x => x.id === this.profileId);
            if (!p) continue;
            matches++;
            for (const [k, v] of Object.entries(p.stats)) totals[k] = (totals[k] ?? 0) + v;
        }
        return [['Matchs', matches] as [string, number], ...Object.entries(totals)];
    }
    get profileAttributes() {
        return this.state && this.pp?.club === 'SELF' ? Object.entries(attributes(this.state, this.pp)).filter(([k]) => k !== 'specialties') : [];
    }
    get profileClubPlayers() {
        return this.state?.players.filter(p => p.club === this.pc?.id) ?? [];
    }
    showEntity(type: string, id: string) {
        this.profileType = type;
        this.profileId = id;
        this.profileSearch = '';
        this.tab = 'Profils';
        this.selected = null;
    }
    clubLabel(id: string) {
        const d = this.state?.divisions.find(d => d.id === id);
        if (d) return this.commercialName + ' · ' + d.name;
        return id === 'SELF' ? this.commercialName : this.state?.world?.clubs.find(c => c.id === id)?.name ?? (id || 'Agent libre');
    }
    playerProfileId = '';
    playerProfilePeriod: 'split' | 'season' | 'recent' | 'career' = 'split';
    get modalPlayer() {
        return this.player(this.playerProfileId);
    }
    get modalHistory() {
        return (this.state?.season?.history[this.playerProfileId] ?? []).slice(-8).reverse();
    }
    profileAgency(p: Player) {
        return this.state ? agentFor(this.state, p)?.name ?? 'Non renseignée' : 'Non renseignée';
    }
    private playerProfileCache?: {
        state: State;
        id: string;
        data: ReturnType<typeof playerProfile>
    };
    get modalProfile() {
        const s = this.state, p = this.modalPlayer;
        if (!s || !p) return undefined;
        if (this.playerProfileCache?.state === s && this.playerProfileCache.id === p.id) return this.playerProfileCache.data;
        const data = playerProfile(s, p);
        this.playerProfileCache = { state: s, id: p.id, data };
        return data;
    }
    showProfile(p: Player) {
        this.contractOpen = false;
        this.selected = null;
        this.playerProfileId = p.id;
        this.playerProfilePeriod = 'split';
    }
    showProfileId(id: string) {
        const p = this.player(id);
        if (p) this.showProfile(p);
    }
    closeProfile() {
        this.playerProfileId = '';
        this.contractOpen = false;
    }
    negotiateProfile(p: Player) {
        this.closeProfile();
        this.choose(p);
    }
    agencyChat = '';
    chatDraft = '';
    contactAgency(id: string) {
        this.personId = '';
        this.agencyId = id;
        this.agencyChat = id;
        this.chatDraft = '';
    }
    get chatMessages() {
        return this.state ? agencyThread(this.state, this.manageTeam, this.agencyChat)?.messages ?? [] : [];
    }
    async sendChat() {
        const text = this.chatDraft.trim();
        if (!text || !this.managed || !this.agencyChat) return;
        await this.act('agency-chat-send', { teamId: this.managed.id, agencyId: this.agencyChat, text });
        if (!this.error) this.chatDraft = '';
    }
    squadLevel = squadLevel;
    squadNames: Record<SquadLevel, string> = { first: 'Équipe première', reserve: 'Réserve', academy: 'Académie' };
    squadFilter = 'all';
    moveSquad(p: Player, level: SquadLevel) {
        return this.act('squad-move', { id: p.id, teamId: p.divisionId, level });
    }
    get youthMatches() {
        return (this.state?.clubLife?.youthMatches ?? []).filter(m => m.club === this.state?.name && m.mandate === (this.state?.director?.started ?? 1) && m.teamId === this.sd?.id).slice().reverse();
    }
    get contractedAcademy() {
        return this.roster.filter(p => p.divisionId === this.sd?.id && squadLevel(p) !== 'first');
    }
    bidDrafts: Partial<Record<string, number>> = {};
    counterBid(b: Bid) {
        return this.worldAction('world-counter', { id: b.id, fee: this.bidDrafts[b.id] ?? b.counterFee ?? b.fee });
    }
    openBidContract(b: Bid) {
        const p = this.player(b.playerId);
        if (!p) return;
        this.choose(p);
        this.teamTarget = b.teamId;
        this.offer.fee = b.fee;
        this.offer.salary = b.salary;
    }
    setReplaySpeed(speed: number) {
        const running = this.replayTimer !== undefined;
        this.stopReplay();
        this.replaySpeed = speed;
        if (running) this.toggleReplay();
    }

    rosterAction(p: Player, type: string) {
        return this.act(type, { id: p.id, teamId: p.divisionId });
    }
    agencyRegion = 'ALL';
    agencySearch = '';
    agencyId = '';
    agencyRole = '';
    agencyMaxAge = 0;
    agencyMaxSalary = 0;
    get agencyRegions() {
        return [...new Set((this.state?.world?.agents ?? []).map(a => subregionFor(a.country)?.id ?? 'OTHER'))].sort();
    }
    get agencyDirectory() {
        return (this.state?.world?.agents ?? []).filter(a => (this.agencyRegion === 'ALL' || subregionFor(a.country)?.id === this.agencyRegion) && (!this.agencySearch || `${a.name} ${this.countryName(a.country)}`.toLowerCase().includes(this.agencySearch.toLowerCase()))).sort((a, b) => a.name.localeCompare(b.name));
    }
    get agencyRoles() {
        return this.managed ? [...new Set(talentProfile(this.managed.game).roles)] : [];
    }
    get agencyRequests() {
        return (this.state?.transferMarket?.agencyRequests ?? []).filter(x => x.teamId === this.manageTeam && x.club === this.state?.name && x.mandate === (this.state?.director?.started ?? 1)).slice().reverse();
    }
    agencyName(id: string) {
        return this.state?.world?.agents.find(a => a.id === id)?.name ?? id;
    }
    agencyPlayers(x: AgencyRequest) {
        return this.state ? agencyAvailable(this.state, x) : [];
    }
    async requestAgency() {
        if (!this.managed || !this.agencyId) return;
        await this.act('agency-request', {
            teamId: this.managed.id,
            agencyId: this.agencyChat || this.agencyId,
            role: this.agencyRole,
            maxAge: this.agencyMaxAge,
            maxSalary: this.agencyMaxSalary
        });
    }

    editType = 'player';
    editId = '';
    editSearch = '';
    editName = '';
    editFullName = '';
    editRating = 50;
    editPotential = 80;
    editReputation = 50;
    editCash = 0;
    editStrategy = 'formation';
    editTactics = 50;
    editDevelopment = 50;
    editManagement = 50;
    editTeam = '';
    editAge = 16;
    editMinLocal = 0;
    get editItems() {
        const s = this.state;
        if (!s) return [];
        const list = this.editType === 'player' ? s.players.filter(p => p.game === this.themeGame) : this.editType === 'coach' ? s.world?.coaches ?? [] : s.world?.clubs ?? [];
        return list.filter(p => p.name.toLowerCase().includes(this.editSearch.toLowerCase())).slice(0, 100);
    }
    chooseEdit(id: string) {
        this.editId = id;
        const s = this.state;
        if (!s) return;
        const p = s.players.find(p => p.id === id), c = s.world?.clubs.find(c => c.id === id), coach = s.world?.coaches.find(c => c.id === id);
        const entity = this.editType === 'player' ? p : this.editType === 'coach' ? coach : c;
        if (!entity) return;
        this.editName = entity.name;
        this.editFullName = p?.fullName ?? '';
        this.editRating = p?.rating ?? 50;
        this.editPotential = p?.potential ?? 80;
        this.editReputation = c?.reputation ?? 50;
        this.editCash = c?.cash ?? 0;
        this.editStrategy = c?.strategy ?? 'formation';
        this.editTactics = coach?.tactics ?? 50;
        this.editDevelopment = coach?.development ?? 50;
        this.editManagement = coach?.management ?? 50;
    }
    saveEdit() {
        return this.act('edit-' + this.editType, {
            id: this.editId,
            name: this.editName,
            fullName: this.editFullName,
            rating: this.editRating,
            potential: this.editPotential,
            reputation: this.editReputation,
            cash: this.editCash,
            strategy: this.editStrategy,
            tactics: this.editTactics,
            development: this.editDevelopment,
            management: this.editManagement,
            teamId: this.editTeam,
            age: this.editAge,
            minLocal: this.editMinLocal
        });
    }
    setEditTeam(id: string) {
        this.editTeam = id;
        const d = this.state?.divisions.find(d => d.id === id);
        if (d) {
            const l = leagueOf(d);
            this.editName = l.name;
            this.editAge = l.age;
            this.editMinLocal = l.minLocal;
        }
    }
    leagueLabel(id: string) {
        return this.state?.season?.customCompetitions?.find(c => c.id === id)?.name ?? this.state?.season?.events.find(e => e.id === id)?.name ?? this.state?.season?.circuitNames[id] ?? this.catalog.leagues.find((l: any) => l.id === id)?.name ?? id;
    }
    get regionalRanks() {
        return this.state ? regionalCoefficients(this.state, this.leagueFilter) : [];
    }
    get globalRanks() {
        return this.state ? competitiveRanking(this.state, this.leagueFilter) : [];
    }
    get competitionRecords() {
        return this.state?.season?.records?.slice().reverse() ?? [];
    }
    get lobbyResults() {
        return this.state?.season?.lobbies?.slice().reverse().slice(0, 20) ?? [];
    }
    get events() {
        return this.state?.season?.events.slice().reverse() ?? [];
    }
    get honours() {
        return this.state?.season?.honours.slice().reverse() ?? [];
    }
    dateLabel(day: number) {
        return (this.state ? careerDate(this.state, day) : new Date(Date.UTC(2027, 0, day))).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    }

    constructor() {
        void this.load();
    }
    async request(path: string, body?: any) {
        if (this.catalog.portfolio && path.startsWith('careers')) return browserCareer(path, body);
        const r = await fetch('/api/' + path, body === undefined ? undefined : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        const raw = await r.text();
        let data: any;
        try {
            data = JSON.parse(raw);
        } catch {
            throw Error('Réponse serveur invalide (HTTP ' + r.status + '). Vérifiez les conteneurs.');
        }
        if (!r.ok) throw Error(Array.isArray(data?.message) ? data.message.join(' · ') : data?.message || 'Erreur serveur (HTTP ' + r.status + ')');
        return data;
    }
    playerAgeLabel(p: Player) {
        const a = this.state ? publicAge(this.state, p) : null;
        return a === null ? 'Non renseigné' : String(a) + ' ans';
    }
    async copyCareer(c: {id:string; version:number}) {
        await this.run(async () => {
            const copy = await this.request('careers/' + encodeURIComponent(c.id) + '/copy', {version:c.version});
            this.saves = await this.request('careers');
            this.uiNotice = 'Copie indépendante créée · #' + copy.id.slice(0,6);
        });
    }
    async deleteCareer(c: any) {
        if (!window.confirm(`Supprimer définitivement la sauvegarde « ${c.name} · J${c.day} · #${c.id.slice(0,6)} » ?`)) return;
        await this.run(async () => {
            if (this.catalog.portfolio) {
                await browserCareer('careers/' + c.id + '/delete');
            } else {
                const r = await fetch('/api/careers/' + encodeURIComponent(c.id), { method: 'DELETE' });
                if (!r.ok) throw Error('Suppression impossible (HTTP ' + r.status + ')');
            }
            this.saves = await this.request('careers');
            this.uiNotice = 'Sauvegarde supprimée';
        });
    }
    async load() {
        try {
            this.catalog = await this.request('catalog');
            this.serverRelease = typeof this.catalog.releaseVersion === 'string' ? this.catalog.releaseVersion : '';
            this.saves = await this.request('careers');
        } catch (e) {
            this.error = String(e);
        }
    }
    accept(c: any) {
        this.id = c.id;
        this.version = c.version;
        const priorDeal = this.selectedDeal;
        this.state = c.state;
        if (this.sponsorScope !== 'club' && !this.state?.divisions.some(d => d.id === this.sponsorScope)) this.sponsorScope = 'club';
        if (!this.banks.some(b => b.id === this.bankId)) this.bankId = this.banks[0]?.id ?? 'elite';
        if (this.unemployed && this.tab !== 'Messagerie') this.navigate('Ma carrière');
        const newDeal = this.selectedDeal;
        if (newDeal?.status === 'counter' && priorDeal?.status !== 'counter') this.counterAmount = newDeal.counter;
        if (!isEnabledGame(this.game)) {
            this.game = '0';
            this.expansionLeague = '';
        }
        if (!isEnabledGame(this.opportunityGame)) this.opportunityGame = '0';
        if (this.ladderWorldwide && !this.ladderGames.some((g: any) => g.id === this.ladderGame)) {
            this.ladderGame = this.catalog.disciplines[0]?.id ?? '';
            this.resetLadder();
        }
        if (!this.activeGames.some((g: any) => g.id === this.themeGame)) this.themeGame = this.activeGames[0]?.id ?? '';
        if (!this.activeGames.some((g: any) => g.id === this.ladderGame) && !this.ladderWorldwide) {
            this.ladderGame = this.activeGames[0]?.id ?? '';
            this.ladderServer = '';
            this.ladderRole = '';
            this.ladderPage = 0;
        }
        if (this.filter && !this.activeGames.some((g: any) => g.id === this.filter)) this.filter = '';
        if (!c.state.divisions.some((d: Division) => d.id === this.worldTeam)) this.changeWorldTeam(c.state.divisions[0]?.id ?? '');
        if (!this.expansionCountry) this.expansionCountry = c.state.country;
        if (!this.teamTarget || !c.state.divisions.some((d: Division) => d.id === this.teamTarget)) this.teamTarget = c.state.divisions[0]?.id ?? '';
        this.jersey = { ...c.state.jersey };
        if (this.tab === 'Maillots') this.loadShirt(this.manageTeam);
        if (!c.state.divisions.some((d: Division) => d.id === this.manageTeam)) {
            this.manageTeam = c.state.divisions[0]?.id ?? '';
            if (this.manageTeam) this.selectActiveTeam(this.manageTeam);
            else this.resetManagement();
        }
        if (this.calendarTeam && !c.state.divisions.some((d: Division) => d.id === this.calendarTeam)) this.changeCalendarTeam(this.manageTeam);
        if (!c.state.divisions.some((d: Division) => d.id === this.recruitTeam)) {
            this.recruitTeam = c.state.divisions[0]?.id ?? '';
            this.changeRecruitTeam();
        }
    }
    async create() {
        await this.run(async () => {
            this.closeProfile();
            this.personId = '';
            this.agencyChat = '';
            this.messageId = '';
            this.recruitTeam = '';
            this.manageTeam = '';
            this.candidateId = '';
            this.recruitView = 'detection';
            this.resetCustom();
            this.customTeam = '';
            this.customSearch = '';
            this.accept(await this.request('careers', {
                mode: this.mode,
                role: this.mode === 'new' ? this.careerRole : 'director',
                contractSigned: true,
                directorSalary: this.mode !== 'new' || this.careerRole === 'director' ? this.initialSalaryOffer : undefined,
                name: this.name,
                club: this.mode === 'real' ? this.realClub : this.club,
                status: this.mode === 'new' ? this.status : undefined,
                game: this.game,
                country: this.mode === 'real' ? this.realSelection?.country : this.country,
                realRegion: this.mode === 'real' ? this.realRegion : undefined,
                residencyMode: this.residencyMode,
                league: this.mode === 'existing' ? this.startLeague : undefined
            }));
            this.resetMarketFilters();
            this.tab = this.unemployed ? 'Ma carrière' : 'Accueil';
            this.navOpen = new Set(this.unemployed ? ['Carrière'] : ['Mon club', 'Sportif', 'Carrière']);
            this.ladderWorldwide = false;
            this.opportunityGame = this.state?.divisions.find(d => isEnabledGame(d.game))?.game ?? '0';
            this.opportunityCountry = this.state?.country ?? 'FR';
            this.expansionCountry = this.state?.country ?? 'FR';
            this.expansionLeague = '';
            this.ladderGame = this.state?.divisions[0]?.game ?? '';
            this.selectTheme(this.ladderGame);
            this.ladderServer = '';
            this.ladderPage = 0;
        });
    }
    async open(id: string) {
        await this.run(async () => {
            this.closeProfile();
            this.personId = '';
            this.agencyChat = '';
            this.messageId = '';
            this.recruitTeam = '';
            this.manageTeam = '';
            this.candidateId = '';
            this.recruitView = 'detection';
            this.resetCustom();
            this.customTeam = '';
            this.customSearch = '';
            this.accept(await this.request('careers/' + id));
            this.resetMarketFilters();
            this.tab = this.unemployed ? 'Ma carrière' : 'Accueil';
            this.navOpen = new Set(this.unemployed ? ['Carrière'] : ['Mon club', 'Sportif', 'Carrière']);
            this.ladderWorldwide = false;
            this.opportunityGame = this.state?.divisions.find(d => isEnabledGame(d.game))?.game ?? '0';
            this.opportunityCountry = this.state?.country ?? 'FR';
            this.expansionCountry = this.state?.country ?? 'FR';
            this.expansionLeague = '';
            this.ladderGame = this.state?.divisions[0]?.game ?? '';
            this.selectTheme(this.ladderGame);
            this.ladderServer = '';
            this.ladderPage = 0;
        });
    }
    async run(fn: () => Promise<void>) {
        if (this.busy) return;
        this.busy = true;
        this.error = '';
        this.uiNotice = '';
        try {
            await fn();
        } catch (e) {
            this.error = e instanceof Error ? e.message : String(e);
        } finally {
            this.busy = false;
        }
    }
    async act(type: string, fields: any = {}) {
        await this.run(async () => {
            const previous = this.state;
            this.accept(await this.request('careers/' + this.id + '/actions', { version: this.version, action: { type, ...fields } }));
            if (['scout', 'shortlist'].includes(type) && this.selected) this.selected = this.player(this.selected.id) ?? null;
            else this.selected = null;
            if (type === 'squad-move') this.worldLineup = this.worldLineup.filter(id => this.firstTeamRoster.some(p => p.id === id));
            if (type === 'coach-hire') this.worldCoachId = '';
            if (type === 'director-resign') this.resignConfirm = false;
            if (type === 'job-accept' && !this.unemployed) this.navigate('Accueil');
            if (type === 'advance' && this.liveSession?.status === 'running' && this.liveSession.officialDay) {
                this.selectActiveTeam(this.liveSession.match.home);
                this.navigate('Scrims');
            }
            this.uiNotice = 'Action enregistrée · sauvegarde à jour';
            if (type === 'advance' && previous && this.state) {
                const r = advanceReport(previous, this.state);
                const urgent = deadlines(this.state, 0).length;
                const match = this.liveSession?.status === 'running' && this.liveSession.officialDay;
                if (!match && urgent && fields.stopOnDecision) this.navigate('Accueil');
                const reason = match ? 'Match officiel' : urgent ? 'Dernier jour pour décider' :
                    r.days < fields.days ? 'Simulation interrompue' : 'Bilan';
                this.uiNotice = [
                    reason + ' · +' + r.days + ' j',
                    ...(previous.name === this.state.name && !this.unemployed ?
                        [(r.cash > 0 ? '+' : '') + this.money(r.cash), (r.fans > 0 ? '+' : '') + r.fans + ' fans'] : []),
                    r.messages + ' nouveau' + (r.messages > 1 ? 'x messages' : ' message')
                ].join(' · ');
            }
        });
    }
    exit() {
        this.recruitContractOpen = false;
        this.stopReplay();
        this.uiNotice = '';
        this.closeProfile();
        this.recruitTeam = '';
        this.candidateId = '';
        this.state = null;
        this.selected = null;
        void this.load();
    }
    title(id: string) {
        return this.allGameDefinitions.find((g: any) => g.id === id)?.name ?? id;
    }
    get roster() {
        return this.state?.players.filter(p => p.club === 'SELF') ?? [];
    }
    rosterScope = 'team';
    get displayedRoster() {
        return this.roster.filter(p => (this.rosterScope === 'all' || p.divisionId === this.manageTeam) && (this.squadFilter === 'all' || squadLevel(p) === this.squadFilter));
    }
    marketSearch = '';
    marketRole = '';
    marketStatus = 'all';
    marketMaxAge = 35;
    marketMaxSalary = 0;
    marketShortlist = false;
    marketSort = 'name';
    marketPage = 0;
    readonly marketPageSize = 40;
    private marketCache: {
        state: State;
        key: string;
        rows: Player[]
    } | undefined;
    get marketRoles() {
        return [
            ...new Set(this.activeGames.filter((g: any) => !this.filter || g.id === this.filter).flatMap((g: any) => talentProfile(g.id).roles))
        ].sort();
    }
    resetMarket() {
        this.marketPage = 0;
        this.selected = null;
    }
    resetMarketFilters() {
        this.filter = this.managed?.game ?? '';
        this.nationFilter = '';
        this.marketSearch = '';
        this.marketRole = '';
        this.marketStatus = 'all';
        this.marketMaxAge = 35;
        this.marketMaxSalary = 0;
        this.marketShortlist = false;
        this.marketSort = 'name';
        this.resetMarket();
    }
    get market() {
        const s = this.state;
        if (!s) return [];
        const key = JSON.stringify([
            this.filter,
            this.nationFilter,
            this.marketRole,
            this.marketStatus,
            this.marketMaxAge,
            this.marketMaxSalary,
            this.marketShortlist,
            this.marketSort,
            this.marketSearch
        ]);
        if (this.marketCache?.state === s && this.marketCache.key === key) return this.marketCache.rows;
        const games = new Set(s.divisions.map(d => d.game)), q = this.marketSearch.trim().toLocaleLowerCase('fr');
        const rows = s.players.filter(p => p.club !== 'SELF' && games.has(p.game) && (!this.filter || p.game === this.filter) && (!this.nationFilter || p.nationality === this.nationFilter) && (!this.marketRole || p.role === this.marketRole) && (!this.marketMaxAge || age(s, p) <= this.marketMaxAge) && (!this.marketMaxSalary || p.salary <= this.marketMaxSalary) && (!this.marketShortlist || s.shortlist.includes(p.id)) && (this.marketStatus === 'all' || (this.marketStatus === 'free' ? !p.club : !!p.club)) && (!q || p.name.toLocaleLowerCase('fr').includes(q) || p.ladder?.handle.toLocaleLowerCase('fr').includes(q) || playerIdentity(p).name.toLocaleLowerCase('fr').includes(q)));
        rows.sort((a, b) => (this.marketSort === 'salary' ? a.salary - b.salary : this.marketSort === 'age' ? age(s, a) - age(s, b) : this.marketSort === 'buyout' ? a.buyout - b.buyout : 0) || a.name.localeCompare(b.name, 'fr') || a.id.localeCompare(b.id));
        this.marketCache = { state: s, key, rows };
        return rows;
    }
    get marketPageCount() {
        return Math.max(1, Math.ceil(this.market.length / this.marketPageSize));
    }
    get marketPageIndex() {
        return Math.min(this.marketPage, this.marketPageCount - 1);
    }
    get marketRows() {
        const i = this.marketPageIndex;
        return this.market.slice(i * this.marketPageSize, (i + 1) * this.marketPageSize);
    }
    trackPlayer(_i: number, p: Player) {
        return p.id;
    }
    closePlayer() {
        if (!this.busy) {
            this.selected = null;
            this.error = '';
        }
    }
    choose(p: Player) {
        this.selected = p;
        this.overrideCoach = false;
        this.selectTheme(p.game);
        this.futureStart = 0;
        this.offerMediaEnabled = false;
        this.offerMedia = { playerShare: mediaMinimum(p), platform: 'Twitch', minHours: 0, maxHours: 40 };
        const d = p.club === 'SELF' && this.state ? teamFor(this.state, p) : this.state?.divisions.find(d => d.id === this.teamTarget && d.game === p.game) ?? this.state?.divisions.find(d => d.game === p.game);
        this.teamTarget = d?.id ?? '';
        this.offer = { salary: p.salary, months: 12, buyout: Math.max(p.buyout, 50000), signing: 0, bonus: 0, fee: p.buyout, promise: 'none' };
        this.error = '';
    }
    async submitOffer(p: Player) {
        if (this.futureStart) {
            await this.act('future-offer', {
                id: p.id,
                teamId: this.teamTarget,
                start: this.futureStart,
                ...this.offer,
                media: this.offerMediaEnabled ? this.offerMedia : undefined
            });
            if (!this.error) this.navigate('Contrats futurs');
            return;
        }
        return this.act(p.club === 'SELF' ? 'renew' : 'sign', {
            id: p.id,
            divisionId: this.teamTarget,
            ...this.offer,
            media: this.offerMediaEnabled ? this.offerMedia : undefined,
            overrideCoach: this.overrideCoach
        });
    }
    get startLeagues() {
        return options(this.game, this.country);
    }
    get browsingLeagues() {
        return options(this.leagueFilter, this.leagueCountry).sort((a, b) => a.tier - b.tier);
    }
    league(d: Division) {
        return leagueOf(d);
    }
    countryName(id: string) {
        return this.catalog.countries.find((c: any) => c.id === id)?.name ?? id;
    }
    playerLeague(p: Player) {
        const d = this.state && p.club === 'SELF' ? teamFor(this.state, p) : undefined;
        return (d ? leagueOf(d).name : findLeague(p.currentLeague, p.game, p.nationality)?.name) ?? (p.club ? 'Circuit local' : 'Libre');
    }
    playerAge(p: Player) {
        return this.state ? age(this.state, p) : p.age;
    }
    local(p: Player, team?: Division) {
        const d = team ?? (this.state && p.club === 'SELF' ? teamFor(this.state, p) : this.state?.divisions.find(d => d.id === this.teamTarget && d.game === p.game) ?? this.state?.divisions.find(d => d.game === p.game));
        return d ? isLocal(p, leagueOf(d)) : false;
    }
    teamSize(d: Division) {
        return this.allGameDefinitions.find((g: any) => g.id === d.game)?.size ?? 5;
    }
    officialStatus(d: Division) {
        return officialReadiness(this.state!, d, this.teamSize(d));
    }
    eligible(d: Division) {
        return this.state ? lineup(this.state, d, this.allGameDefinitions.find((g: any) => g.id === d.game)?.size ?? 5) : [];
    }
    slots(d: Division) {
        return options(d.game, d.country).filter(l => l.access === 'partner' && l.slotPrice > 0 && !(this.state && leagueConflict(this.state, l, d.id)));
    }
    standings(d: Division) {
        return [
            ...d.opponents,
            { name: this.teamDisplay(d.name, d.id), rating: 0, wins: d.splitWins, losses: d.splitLosses, lobbyPoints: d.lobbyPoints }
        ].sort((a, b) => ((b.lobbyPoints ?? 0) - (a.lobbyPoints ?? 0)) || b.wins - a.wins || a.losses - b.losses);
    }
    get report() {
        return this.state && this.selected && this.selected.club !== 'SELF' ? this.eligibleTeams.some(d => d.id === this.teamTarget) ? recruitmentReport(this.state, this.selected, { ...this.offer, divisionId: this.teamTarget }) : null : null;
    }
    residencyDays(p: Player) {
        const d = this.state ? teamFor(this.state, p) : undefined;
        return d ? p.history[leagueOf(d).region] ?? 0 : 0;
    }
    get expansionLeagues() {
        return options(this.game, this.expansionCountry).filter(l => !(l.access === 'partner' && l.slotPrice > 0) && !(this.state && leagueConflict(this.state, l)));
    }
    get eligibleTeams() {
        return this.state?.divisions.filter(d => d.game === this.selected?.game) ?? [];
    }
    teamLabel(p: Player) {
        return this.state ? teamFor(this.state, p)?.name ?? '—' : '—';
    }
    get ladderProfile() {
        const p = talentProfile(this.ladderGame || '0');
        return { ...p, roles: [...new Set(p.roles)] };
    }
    get servers() {
        return [...new Set(this.state?.players.filter(p => p.game === this.ladderGame).map(p => p.ladder?.server ?? '') ?? [])].sort();
    }
    private ladderCache?: {
        state: State;
        key: string;
        rows: {
            p: Player;
            rank: number
        }[]
    };
    get ladderRows() {
        if (!this.ladderGame || !this.state) return [];
        const key = JSON.stringify([
            this.ladderGame,
            this.ladderServer,
            this.ladderAge,
            this.ladderFreeOnly,
            this.ladderRole,
            this.ladderSearch,
            this.onlyShortlist
        ]);
        if (this.ladderCache?.state === this.state && this.ladderCache.key === key) return this.ladderCache.rows;
        const list = this.state?.players.filter(p => p.game === this.ladderGame && (!this.ladderServer || p.ladder?.server === this.ladderServer)) ?? [];
        const ranks = new Map<string, number>();
        const rows = list.sort((a, b) => (b.ladder?.score ?? 0) - (a.ladder?.score ?? 0) || a.id.localeCompare(b.id)).map(p => {
            const key = p.ladder?.server ?? '';
            const rank = (ranks.get(key) ?? 0) + 1;
            ranks.set(key, rank);
            return { p, rank };
        }).filter(({ p }) => this.playerAge(p) >= 16 && this.playerAge(p) <= this.ladderAge && (!this.ladderFreeOnly || !p.club) && (!this.ladderRole || p.role === this.ladderRole) && (!this.ladderSearch || p.name.toLowerCase().includes(this.ladderSearch.toLowerCase()) || p.ladder?.handle.toLowerCase().includes(this.ladderSearch.toLowerCase())) && (!this.onlyShortlist || this.state?.shortlist.includes(p.id)));
        this.ladderCache = { state: this.state, key, rows };
        return rows;
    }
    canContactLadder(p: Player) {
        return !!this.state?.divisions.some(d => d.game === p.game && age(this.state!, p) >= leagueOf(d).age);
    }
    rosterView: 'roster' | 'pending' = 'roster';
    private actionCache?: {
        state: State | null;
        team: string;
        counts: Record<string, number>;
        applicants: ReturnType<typeof pendingApplicants>
    };
    private get actionSnapshot() {
        if (!this.actionCache || this.actionCache.state !== this.state || this.actionCache.team !== this.manageTeam) this.actionCache = {
            state: this.state,
            team: this.manageTeam,
            counts: actionCounts(this.state, this.manageTeam),
            applicants: pendingApplicants(this.state)
        };
        return this.actionCache;
    }
    get navCounts() {
        return this.actionSnapshot.counts;
    }
    get pendingPlayers() {
        return this.actionSnapshot.applicants;
    }
    get inboundPlayers() {
        return this.pendingPlayers.filter(x => x.teamId === this.recruitTeam);
    }
    financeBadge(key: string) {
        const c = financeActionCounts(this.state);
        return key === 'capital' ? c.capital : key === 'bank' ? c.bank : key === 'sponsors' ? c.sponsors : 0;
    }
    openPendingPlayers() {
        this.navigate('Effectifs');
        this.rosterView = 'pending';
    }
    openPendingCandidate(p: Player, teamId: string, contract = false) {
        this.openRecruit(p, teamId);
        if (contract) this.contractCandidate(p);
        else setTimeout(() => document.getElementById('recruit-talk')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
    }

    get pageRows() {
        return this.ladderRows.slice(this.ladderPage * 40, (this.ladderPage + 1) * 40);
    }
    ladderRank(p: Player) {
        return talentProfile(p.game).rank(p.ladder?.score ?? 0);
    }
    winrate(p: Player) {
        return p.ladder?.games ? Math.round(p.ladder.wins / p.ladder.games * 100) : 0;
    }
    ratingView(p: Player, divisionId?: string) {
        return this.state ? scoutRange(this.state, p, divisionId ?? (this.state.divisions.find(d => d.id === this.teamTarget && d.game === p.game)?.id ?? this.state.divisions.find(d => d.game === p.game)?.id ?? '')) : { rating: '?', potential: '?', confidence: '' };
    }
    player(id: string) {
        return this.state?.players.find(p => p.id === id);
    }
    teamName(id: string) {
        return this.state?.divisions.find(d => d.id === id)?.name ?? 'Scouting mondial';
    }
    scout(p: Player) {
        return this.act('scout', { id: p.id, divisionId: this.teamTarget, days: this.scoutDays });
    }
    shortlist(p: Player) {
        return this.act('shortlist', { id: p.id });
    }
    resetLadder() {
        this.selectTheme(this.ladderGame);
        this.ladderServer = '';
        this.ladderRole = '';
        this.ladderPage = 0;
    }
    money(n: number, cc = this.currencyCountry) {
        return formatMoney(n, cc);
    }
}
bootstrapApplication(App).catch(console.error);
