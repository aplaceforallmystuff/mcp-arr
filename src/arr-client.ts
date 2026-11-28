/**
 * *arr Suite API Client
 *
 * All *arr applications (Sonarr, Radarr, Lidarr, Prowlarr) use
 * the same REST API pattern with X-Api-Key header authentication.
 */

import { pathId } from "./security.js";

export type ArrService = 'sonarr' | 'radarr' | 'lidarr' | 'prowlarr';

export interface ArrConfig {
  url: string;
  apiKey: string;
}

export interface SystemStatus {
  appName: string;
  version: string;
  buildTime: string;
  isDebug: boolean;
  isProduction: boolean;
  isAdmin: boolean;
  isUserInteractive: boolean;
  startupPath: string;
  appData: string;
  osName: string;
  isDocker: boolean;
  isLinux: boolean;
  isOsx: boolean;
  isWindows: boolean;
}

export interface QueueItem {
  id: number;
  title: string;
  status: string;
  trackedDownloadStatus: string;
  trackedDownloadState: string;
  statusMessages: Array<{ title: string; messages: string[] }>;
  downloadId: string;
  protocol: string;
  downloadClient: string;
  outputPath: string;
  sizeleft: number;
  size: number;
  timeleft: string;
  estimatedCompletionTime: string;
}

export interface Series {
  id: number;
  title: string;
  sortTitle: string;
  status: string;
  overview: string;
  network: string;
  airTime: string;
  images: Array<{ coverType: string; url: string }>;
  seasons: Array<{ seasonNumber: number; monitored: boolean }>;
  year: number;
  path: string;
  qualityProfileId: number;
  seasonFolder: boolean;
  monitored: boolean;
  runtime: number;
  tvdbId: number;
  tvRageId: number;
  tvMazeId: number;
  firstAired: string;
  seriesType: string;
  cleanTitle: string;
  imdbId: string;
  titleSlug: string;
  genres: string[];
  tags: number[];
  added: string;
  ratings: { votes: number; value: number };
  statistics: {
    seasonCount: number;
    episodeFileCount: number;
    episodeCount: number;
    totalEpisodeCount: number;
    sizeOnDisk: number;
    percentOfEpisodes: number;
  };
}

export interface Episode {
  id: number;
  seriesId: number;
  tvdbId: number;
  episodeFileId: number;
  seasonNumber: number;
  episodeNumber: number;
  title: string;
  airDate: string;
  airDateUtc: string;
  overview: string;
  hasFile: boolean;
  monitored: boolean;
  absoluteEpisodeNumber: number;
  unverifiedSceneNumbering: boolean;
  episodeFile?: {
    id: number;
    relativePath: string;
    path: string;
    size: number;
    dateAdded: string;
    quality: { quality: { id: number; name: string } };
  };
}

export interface Movie {
  id: number;
  title: string;
  sortTitle: string;
  sizeOnDisk: number;
  status: string;
  overview: string;
  inCinemas: string;
  physicalRelease: string;
  digitalRelease: string;
  images: Array<{ coverType: string; url: string }>;
  website: string;
  year: number;
  hasFile: boolean;
  youTubeTrailerId: string;
  studio: string;
  path: string;
  qualityProfileId: number;
  monitored: boolean;
  minimumAvailability: string;
  isAvailable: boolean;
  folderName: string;
  runtime: number;
  cleanTitle: string;
  imdbId: string;
  tmdbId: number;
  titleSlug: string;
  genres: string[];
  tags: number[];
  added: string;
  ratings: Record<string, { votes: number; value: number; type: string }>;
  movieFile?: {
    id: number;
    relativePath: string;
    path: string;
    size: number;
    dateAdded: string;
    quality: { quality: { id: number; name: string; source?: string; resolution?: number } };
    mediaInfo?: {
      audioBitrate: number;
      audioChannels: number;
      audioCodec: string;
      audioLanguages: string;
      audioStreamCount: number;
      videoBitDepth: number;
      videoBitrate: number;
      videoCodec: string;
      videoDynamicRange: string;
      videoDynamicRangeType: string;
      videoFps: number;
      resolution: string;
      runTime: string;
      scanType: string;
      subtitles: string;
    };
  };
}

export interface Album {
  id: number;
  title: string;
  disambiguation: string;
  overview: string;
  artistId: number;
  foreignAlbumId: string;
  monitored: boolean;
  anyReleaseOk: boolean;
  profileId: number;
  duration: number;
  albumType: string;
  genres: string[];
  images: Array<{ coverType: string; url: string }>;
  links: Array<{ url: string; name: string }>;
  statistics?: {
    trackFileCount: number;
    trackCount: number;
    totalTrackCount: number;
    sizeOnDisk: number;
    percentOfTracks: number;
  };
  releaseDate: string;
  releases: Array<{
    id: number;
    albumId: number;
    foreignReleaseId: string;
    title: string;
    status: string;
    duration: number;
    trackCount: number;
    monitored: boolean;
  }>;
  grabbed: boolean;
}

export interface Artist {
  id: number;
  artistName: string;
  sortName: string;
  status: string;
  overview: string;
  artistType: string;
  disambiguation: string;
  links: Array<{ url: string; name: string }>;
  images: Array<{ coverType: string; url: string }>;
  path: string;
  qualityProfileId: number;
  metadataProfileId: number;
  monitored: boolean;
  monitorNewItems: string;
  genres: string[];
  cleanName: string;
  foreignArtistId: string;
  tags: number[];
  added: string;
  ratings: { votes: number; value: number };
  statistics: {
    albumCount: number;
    trackFileCount: number;
    trackCount: number;
    totalTrackCount: number;
    sizeOnDisk: number;
    percentOfTracks: number;
  };
}

export interface Indexer {
  id: number;
  name: string;
  enableRss: boolean;
  enableAutomaticSearch: boolean;
  enableInteractiveSearch: boolean;
  protocol: string;
  priority: number;
  added: string;
}

// Configuration interfaces
export interface QualityProfile {
  id: number;
  name: string;
  upgradeAllowed: boolean;
  cutoff: number;
  items: Array<{
    id?: number;
    name?: string;
    quality?: { id: number; name: string; source: string; resolution: number };
    items?: Array<{ quality: { id: number; name: string } }>;
    allowed: boolean;
  }>;
  minFormatScore: number;
  cutoffFormatScore: number;
  formatItems: Array<{
    format: number;
    name: string;
    score: number;
  }>;
}

export interface QualityDefinition {
  id: number;
  quality: {
    id: number;
    name: string;
    source: string;
    resolution: number;
  };
  title: string;
  weight: number;
  minSize: number;
  maxSize: number;
  preferredSize: number;
}

export interface DownloadClient {
  id: number;
  name: string;
  implementation: string;
  implementationName: string;
  configContract: string;
  enable: boolean;
  protocol: string;
  priority: number;
  removeCompletedDownloads: boolean;
  removeFailedDownloads: boolean;
  fields: Array<{
    name: string;
    value: unknown;
  }>;
  tags: number[];
}

export interface NamingConfig {
  renameEpisodes?: boolean;
  replaceIllegalCharacters: boolean;
  colonReplacementFormat?: string;
  standardEpisodeFormat?: string;
  dailyEpisodeFormat?: string;
  animeEpisodeFormat?: string;
  seriesFolderFormat?: string;
  seasonFolderFormat?: string;
  specialsFolderFormat?: string;
  multiEpisodeStyle?: number;
  // Radarr
  renameMovies?: boolean;
  movieFolderFormat?: string;
  standardMovieFormat?: string;
  // Lidarr
  renameTracks?: boolean;
  artistFolderFormat?: string;
  albumFolderFormat?: string;
  trackFormat?: string;
}

export interface MediaManagementConfig {
  autoUnmonitorPreviouslyDownloadedEpisodes?: boolean;
  autoUnmonitorPreviouslyDownloadedMovies?: boolean;
  recycleBin: string;
  recycleBinCleanupDays: number;
  downloadPropersAndRepacks: string;
  createEmptySeriesFolders?: boolean;
  createEmptyMovieFolders?: boolean;
  deleteEmptyFolders: boolean;
  fileDate: string;
  rescanAfterRefresh: string;
  setPermissionsLinux: boolean;
  chmodFolder: string;
  chownGroup: string;
  episodeTitleRequired?: string;
  skipFreeSpaceCheckWhenImporting: boolean;
  minimumFreeSpaceWhenImporting: number;
  copyUsingHardlinks: boolean;
  importExtraFiles: boolean;
  extraFileExtensions: string;
  enableMediaInfo: boolean;
}

export interface HealthCheck {
  source: string;
  type: string;
  message: string;
  wikiUrl: string;
}

export interface Tag {
  id: number;
  label: string;
}

export interface RootFolder {
  id: number;
  path: string;
  accessible: boolean;
  freeSpace: number;
  unmappedFolders?: Array<{ name: string; path: string }>;
}

export interface MetadataProfile {
  id: number;
  name: string;
  minPopularity?: number;
  skipMissingDate: boolean;
  skipMissingIsbn: boolean;
  skipPartsAndSets: boolean;
  skipSeriesSecondary: boolean;
  allowedLanguages?: string;
  minPages?: number;
}

export interface SearchResult {
  title: string;
  sortTitle: string;
  status: string;
  overview: string;
  year: number;
  images: Array<{ coverType: string; url: string }>;
  remotePoster?: string;
  // Sonarr specific
  tvdbId?: number;
  // Radarr specific
  tmdbId?: number;
  imdbId?: string;
  // Lidarr specific
  foreignArtistId?: string;
  artistName?: string;
  disambiguation?: string;
}

// eventType arrives as a camelCase name (e.g. "grabbed") even though the
// history endpoints filter on its integer value.
export interface HistoryRecord {
  id: number;
  date: string;
  eventType: string;
  sourceTitle: string;
  downloadId?: string;
}

export interface LidarrTrackFile {
  id: number;
  albumId: number;
  path: string;
  size: number;
  dateAdded: string;
}

export interface SonarrEpisodeFile {
  id: number;
  seriesId: number;
  seasonNumber: number;
  relativePath: string;
  size: number;
  dateAdded?: string;
  sceneName?: string;
  releaseGroup?: string;
  quality?: { quality?: { name?: string; resolution?: number } };
  mediaInfo?: Record<string, unknown>;
}

export interface RadarrMovieFile {
  id: number; movieId: number; relativePath: string; size: number;
  sceneName?: string; releaseGroup?: string;
  quality?: { quality?: { name?: string; resolution?: number } };
  mediaInfo?: Record<string, unknown>;
}

export interface SonarrRelease {
  guid?: string;
  indexerId?: number;
  title?: string;
  size?: number;
  indexer?: string;
  protocol?: string;
  quality?: { quality?: { name?: string; resolution?: number } };
  languages?: Array<{ name?: string }>;
  rejected?: boolean;
  rejections?: string[];
  customFormatScore?: number;
  seeders?: number;
  leechers?: number;
  age?: number;
  downloadAllowed?: boolean;
}

export interface RadarrRelease extends SonarrRelease { }

export interface ManualImportCandidate {
  path: string;
  folderName?: string;
  size: number;
  movie?: { id: number };
  quality: { quality: { id: number };[key: string]: unknown };
  languages: Array<{ id: number; name: string }>;
  releaseGroup?: string;
  indexerFlags?: number;
  downloadId?: string;
  rejections?: Array<{ reason: string; type?: string }>;
}

export interface ManualImportSelection {
  path: string;
  movieId: number;
  expectedSizeBytes: number;
  acknowledgedRejections?: string[];
}

export interface ManualImportScope { folder?: string; downloadId?: string }

export class ArrValidationError extends Error {}

// Unknown rejection wording must be reviewed rather than treated as a preference.
function isPreferenceRejection(reason: string): boolean {
  return reason === "Not an upgrade" || reason === "Existing file meets cutoff" ||
    /^Existing file meets cutoff: (?:Remux|Bluray|WEBDL|WEBRip|HDTV)-(?:720p|1080p|2160p)$/.test(reason);
}

export class ArrClient {
  private config: ArrConfig;
  private serviceName: ArrService;
  protected apiVersion: string = 'v3';

  constructor(serviceName: ArrService, config: ArrConfig) {
    this.serviceName = serviceName;
    this.config = {
      url: config.url.replace(/\/$/, ''),
      apiKey: config.apiKey
    };
  }

  /**
   * Make an API request
   */
  protected async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.config.url}/api/${this.apiVersion}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Api-Key': this.config.apiKey,
      ...(options.headers as Record<string, string> || {}),
    };

    const response = await fetch(url, {
      ...options,
      headers,
    });

    const text = await response.text();
    if (!response.ok) {
      throw new Error(`${this.serviceName} API error: ${response.status} ${response.statusText} - ${text}`);
    }

    // DELETE endpoints answer 200 with an empty body.
    return (text ? JSON.parse(text) : undefined) as T;
  }

  /**
   * Mark a grabbed history record as failed. The *arr app blocklists the
   * release and, if "Redownload Failed" is enabled, queues its own search.
   */
  async markHistoryFailed(historyId: number): Promise<void> {
    await this.request<unknown>(`/history/failed/${pathId(historyId)}`, { method: 'POST' });
  }

  /**
   * Get system status
   */
  async getStatus(): Promise<SystemStatus> {
    return this.request<SystemStatus>('/system/status');
  }

  /**
   * Get download queue
   */
  async getQueue(page = 1, pageSize = 100): Promise<{ records: QueueItem[]; totalRecords: number }> {
    const params = new URLSearchParams({
      includeUnknownSeriesItems: "true",
      includeUnknownMovieItems: "true",
      page: String(page),
      pageSize: String(pageSize),
    });
    return this.request<{ records: QueueItem[]; totalRecords: number }>(`/queue?${params.toString()}`);
  }

  /**
   * Get calendar items (upcoming releases)
   */
  async getCalendar(start?: string, end?: string): Promise<unknown[]> {
    const params = new URLSearchParams();
    if (start) params.append('start', start);
    if (end) params.append('end', end);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request<unknown[]>(`/calendar${query}`);
  }

  /**
   * Get all root folders
   */
  async getRootFolders(): Promise<Array<{ id: number; path: string; freeSpace: number }>> {
    return this.request<Array<{ id: number; path: string; freeSpace: number }>>('/rootfolder');
  }

  /**
   * Test connection
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.getStatus();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get quality profiles
   */
  async getQualityProfiles(): Promise<QualityProfile[]> {
    return this.request<QualityProfile[]>('/qualityprofile');
  }

  /**
   * Get quality definitions (size limits)
   */
  async getQualityDefinitions(): Promise<QualityDefinition[]> {
    return this.request<QualityDefinition[]>('/qualitydefinition');
  }

  /**
   * Get download clients
   */
  async getDownloadClients(): Promise<DownloadClient[]> {
    return this.request<DownloadClient[]>('/downloadclient');
  }

  /**
   * Get naming configuration
   */
  async getNamingConfig(): Promise<NamingConfig> {
    return this.request<NamingConfig>('/config/naming');
  }

  /**
   * Get media management configuration
   */
  async getMediaManagement(): Promise<MediaManagementConfig> {
    return this.request<MediaManagementConfig>('/config/mediamanagement');
  }

  /**
   * Get health check issues
   */
  async getHealth(): Promise<HealthCheck[]> {
    return this.request<HealthCheck[]>('/health');
  }

  /**
   * Get all tags
   */
  async getTags(): Promise<Tag[]> {
    return this.request<Tag[]>('/tag');
  }

  /**
   * Get detailed root folders
   */
  async getRootFoldersDetailed(): Promise<RootFolder[]> {
    return this.request<RootFolder[]>('/rootfolder');
  }

  /**
   * Get indexers (per-app configuration, not Prowlarr)
   */
  async getIndexers(): Promise<Indexer[]> {
    return this.request<Indexer[]>('/indexer');
  }
}

// Service-specific clients

export class SonarrClient extends ArrClient {
  async grabEpisodeRelease(episodeId: number, indexerId: number, guid: string, acknowledgedRejections: string[] = []): Promise<unknown> {
    const releases = await this.request<Array<{ indexerId?: number; guid?: string; downloadAllowed?: boolean; rejected?: boolean; rejections?: string[] }>>(`/release?episodeId=${pathId(episodeId)}`);
    const matches = releases.filter(r => r.indexerId === indexerId && r.guid === guid);
    if (matches.length !== 1) throw new ArrValidationError("Selected release is missing or ambiguous; inspect current results");
    const release = matches[0];
    if (!release) throw new ArrValidationError("Selected release is no longer available for this episode");
    const reasons = release.rejections ?? [];
    if (!Array.isArray(reasons) || reasons.some(reason => typeof reason !== "string")) {
      throw new ArrValidationError("Release rejection metadata is invalid; inspect current results");
    }
    if ((release.rejected && reasons.length === 0) ||
      reasons.some(reason => !isPreferenceRejection(reason) || !acknowledgedRejections.includes(reason)) ||
      acknowledgedRejections.some(reason => !reasons.includes(reason))) {
      throw new ArrValidationError("Release rejections are substantive, unacknowledged, or changed; inspect current results");
    }
    if (release.downloadAllowed !== true) throw new ArrValidationError("Sonarr reports that this release cannot be downloaded");
    return this['request']<unknown>('/release', {
      method: 'POST',
      body: JSON.stringify({ guid, indexerId }),
    });
  }

  async getEpisodeReleases(episodeId: number): Promise<SonarrRelease[]> {
    return this['request']<SonarrRelease[]>(`/release?episodeId=${pathId(episodeId)}`);
  }

  async getEpisodeFiles(seriesId: number): Promise<SonarrEpisodeFile[]> {
    return this['request']<SonarrEpisodeFile[]>(`/episodefile?seriesId=${pathId(seriesId)}`);
  }

  async getEpisodeFile(episodeFileId: number): Promise<SonarrEpisodeFile> {
    return this.request<SonarrEpisodeFile>(`/episodefile/${pathId(episodeFileId)}`);
  }

  async getEpisodeById(episodeId: number): Promise<Episode> {
    return this.request<Episode>(`/episode/${pathId(episodeId)}`);
  }

  // Sonarr ignores episodeFileId whenever seriesId is also given, so send it alone.
  async getEpisodesByFile(episodeFileId: number): Promise<Episode[]> {
    const episodes = await this.request<Episode[]>(`/episode?episodeFileId=${pathId(episodeFileId)}`);
    return episodes.filter(e => e.episodeFileId === episodeFileId);
  }

  /** Newest first. Sonarr has no unpaged per-episode history route. */
  async getEpisodeHistory(episodeId: number, eventType?: number, pageSize = 100): Promise<HistoryRecord[]> {
    const params = new URLSearchParams({
      episodeId: pathId(episodeId),
      page: '1',
      pageSize: String(pageSize),
      sortKey: 'date',
      sortDirection: 'descending',
    });
    if (eventType !== undefined) params.set('eventType', String(eventType));
    const page = await this.request<{ records: HistoryRecord[] }>(`/history?${params}`);
    return page.records;
  }

  async deleteEpisodeFile(episodeFileId: number): Promise<void> {
    await this.request<unknown>(`/episodefile/${pathId(episodeFileId)}`, { method: 'DELETE' });
  }

  constructor(config: ArrConfig) {
    super('sonarr', config);
  }

  /**
   * Get all series
   */
  async getSeries(): Promise<Series[]> {
    return this['request']<Series[]>('/series');
  }

  /**
   * Get a specific series
   */
  async getSeriesById(id: number): Promise<Series> {
    return this['request']<Series>(`/series/${pathId(id)}`);
  }

  /**
   * Search for series
   */
  async searchSeries(term: string): Promise<SearchResult[]> {
    return this['request']<SearchResult[]>(`/series/lookup?term=${encodeURIComponent(term)}`);
  }

  /**
   * Add a series
   */
  async addSeries(series: Partial<Series> & { tvdbId: number; rootFolderPath: string; qualityProfileId: number }): Promise<Series> {
    return this['request']<Series>('/series', {
      method: 'POST',
      body: JSON.stringify({
        ...series,
        monitored: series.monitored ?? true,
        seasonFolder: series.seasonFolder ?? true,
        addOptions: {
          searchForMissingEpisodes: true,
        },
      }),
    });
  }

  /**
   * Trigger a search for missing episodes
   */
  async searchMissing(seriesId: number): Promise<{ id: number }> {
    return this['request']<{ id: number }>('/command', {
      method: 'POST',
      body: JSON.stringify({
        name: 'SeriesSearch',
        seriesId,
      }),
    });
  }

  /**
   * Get episodes for a series, optionally filtered by season
   */
  async getEpisodes(seriesId: number, seasonNumber?: number): Promise<Episode[]> {
    let url = `/episode?seriesId=${pathId(seriesId)}`;
    if (seasonNumber !== undefined) {
      url += `&seasonNumber=${encodeURIComponent(seasonNumber)}`;
    }
    return this['request']<Episode[]>(url);
  }

  /**
   * Search for a specific episode
   */
  async searchEpisode(episodeIds: number[]): Promise<{ id: number }> {
    return this['request']<{ id: number }>('/command', {
      method: 'POST',
      body: JSON.stringify({
        name: 'EpisodeSearch',
        episodeIds,
      }),
    });
  }

  /**
   * Trigger a refresh for a specific series
   */
  async refreshSeries(seriesId: number): Promise<{ id: number }> {
    return this['request']<{ id: number }>('/command', {
      method: 'POST',
      body: JSON.stringify({
        name: 'RefreshSeries',
        seriesId,
      }),
    });
  }
}

export class RadarrClient extends ArrClient {
  async getManualImportCandidates(scope: ManualImportScope): Promise<ManualImportCandidate[]> {
    if (!scope || (!scope.folder && !scope.downloadId)) {
      throw new ArrValidationError('Provide a folder or downloadId to inspect');
    }
    const params = new URLSearchParams({ filterExistingFiles: 'true' });
    for (const key of ['folder', 'downloadId'] as const) {
      if (scope[key] !== undefined) {
        if (typeof scope[key] !== 'string' || !scope[key]!.trim() || scope[key]!.length > 4096) {
          throw new ArrValidationError(`Invalid ${key}`);
        }
        params.set(key, scope[key]!);
      }
    }
    return this.request<ManualImportCandidate[]>(`/manualimport?${params}`);
  }

  async manualImport(scope: ManualImportScope, files: ManualImportSelection[], importMode: string, confirmed: boolean): Promise<unknown> {
    if (confirmed !== true) throw new ArrValidationError('Explicit confirmation is required for manual import');
    if (!['auto', 'copy', 'move'].includes(importMode)) throw new ArrValidationError('Invalid importMode');
    if (!Array.isArray(files) || files.length < 1 || files.length > 25) throw new ArrValidationError('Select 1 to 25 files');
    const paths = new Set<string>();
    const movieIds = new Set<number>();
    for (const file of files) {
      if (!file || typeof file.path !== 'string' || !file.path.trim() || file.path.length > 4096 || paths.has(file.path) || movieIds.has(file.movieId) ||
        !Number.isSafeInteger(file.movieId) || file.movieId <= 0 ||
        !Number.isSafeInteger(file.expectedSizeBytes) || file.expectedSizeBytes <= 0 ||
        (file.acknowledgedRejections !== undefined && (!Array.isArray(file.acknowledgedRejections) ||
          file.acknowledgedRejections.some(r => typeof r !== 'string')))) {
        throw new ArrValidationError('Invalid or duplicate file selection');
      }
      paths.add(file.path);
      movieIds.add(file.movieId);
    }
    // Re-scan immediately before submission; never accept caller-supplied quality or language claims.
    const candidates = await this.getManualImportCandidates(scope);
    const selected = files.map(file => {
      const matches = candidates.filter(c => c.path === file.path);
      if (matches.length !== 1) throw new ArrValidationError("Selected import path is missing or ambiguous; inspect candidates again");
      const candidate = matches[0];
      if (!candidate || candidate.movie?.id !== file.movieId || candidate.size !== file.expectedSizeBytes) {
        throw new ArrValidationError('Selected file changed or movie mapping is unresolved; inspect candidates again');
      }
      if (!Number.isSafeInteger(candidate.quality?.quality?.id) || candidate.quality.quality.id <= 0 ||
        !Array.isArray(candidate.languages) || !candidate.languages.length ||
        candidate.languages.some(l => !Number.isSafeInteger(l?.id) || l.id <= 0)) {
        throw new ArrValidationError('Resolve unknown quality or languages before importing');
      }
      if (scope.downloadId && candidate.downloadId && scope.downloadId !== candidate.downloadId) {
        throw new ArrValidationError("Candidate download ID changed; inspect candidates again");
      }
      if (!Array.isArray(candidate.rejections ?? []) || (candidate.rejections ?? []).some(r => typeof r?.reason !== "string")) {
        throw new ArrValidationError("Import rejection metadata is invalid; inspect candidates again");
      }
      const reasons = (candidate.rejections ?? []).map(r => r.reason);
      const acknowledged = file.acknowledgedRejections ?? [];
      if (reasons.some(r => !isPreferenceRejection(r) || !acknowledged.includes(r)) || acknowledged.some(r => !reasons.includes(r))) {
        throw new ArrValidationError('Import rejections are substantive, changed or not explicitly acknowledged; inspect candidates again');
      }
      return {
        path: candidate.path, folderName: candidate.folderName, movieId: file.movieId,
        quality: candidate.quality, languages: candidate.languages,
        releaseGroup: candidate.releaseGroup, indexerFlags: candidate.indexerFlags,
        downloadId: candidate.downloadId || scope.downloadId,
      };
    });
    return this.request('/command', { method: 'POST', body: JSON.stringify({ name: 'ManualImport', files: selected, importMode }) });
  }

  async getCommand(commandId: number): Promise<unknown> {
    if (!Number.isSafeInteger(commandId) || commandId <= 0) throw new ArrValidationError('Invalid commandId');
    return this.request(`/command/${pathId(commandId)}`);
  }

  async grabMovieRelease(movieId: number, indexerId: number, guid: string, acknowledgedRejections: string[] = []): Promise<unknown> {
    const releases = await this.request<Array<{ indexerId?: number; guid?: string; downloadAllowed?: boolean; rejected?: boolean; rejections?: string[] }>>(`/release?movieId=${pathId(movieId)}`);
    const matches = releases.filter(r => r.indexerId === indexerId && r.guid === guid);
    if (matches.length !== 1) throw new ArrValidationError("Selected release is missing or ambiguous; inspect current results");
    const release = matches[0];
    if (!release) throw new ArrValidationError("Selected release is no longer available for this movie");
    const reasons = release.rejections ?? [];
    if (!Array.isArray(reasons) || reasons.some(reason => typeof reason !== "string")) {
      throw new ArrValidationError("Release rejection metadata is invalid; inspect current results");
    }
    if ((release.rejected && reasons.length === 0) ||
      reasons.some(reason => !isPreferenceRejection(reason) || !acknowledgedRejections.includes(reason)) ||
      acknowledgedRejections.some(reason => !reasons.includes(reason))) {
      throw new ArrValidationError("Release rejections are substantive, unacknowledged, or changed; inspect current results");
    }
    if (release.downloadAllowed !== true) throw new ArrValidationError("Radarr reports that this release cannot be downloaded");
    return this['request']<unknown>('/release', { method: 'POST', body: JSON.stringify({ guid, indexerId }) });
  }

  async getMovieReleases(movieId: number): Promise<RadarrRelease[]> {
    return this['request']<RadarrRelease[]>(`/release?movieId=${pathId(movieId)}`);
  }

  async getMovieFiles(movieId: number): Promise<RadarrMovieFile[]> {
    return this['request']<RadarrMovieFile[]>(`/moviefile?movieId=${pathId(movieId)}`);
  }

  async getMovieHistory(movieId: number, eventType?: number): Promise<HistoryRecord[]> {
    const params = new URLSearchParams({ movieId: pathId(movieId) });
    if (eventType !== undefined) params.set('eventType', String(eventType));
    return this.request<HistoryRecord[]>(`/history/movie?${params}`);
  }

  async deleteMovieFile(movieFileId: number): Promise<void> {
    await this.request<unknown>(`/moviefile/${pathId(movieFileId)}`, { method: 'DELETE' });
  }

  constructor(config: ArrConfig) {
    super('radarr', config);
  }

  /**
   * Get all movies
   */
  async getMovies(): Promise<Movie[]> {
    return this['request']<Movie[]>('/movie');
  }

  /**
   * Get a specific movie
   */
  async getMovieById(id: number): Promise<Movie> {
    return this['request']<Movie>(`/movie/${pathId(id)}`);
  }

  /**
   * Search for movies
   */
  async searchMovies(term: string): Promise<SearchResult[]> {
    return this['request']<SearchResult[]>(`/movie/lookup?term=${encodeURIComponent(term)}`);
  }

  /**
   * Add a movie
   */
  async addMovie(movie: Partial<Movie> & { tmdbId: number; rootFolderPath: string; qualityProfileId: number }): Promise<Movie> {
    return this['request']<Movie>('/movie', {
      method: 'POST',
      body: JSON.stringify({
        ...movie,
        monitored: movie.monitored ?? true,
        addOptions: {
          searchForMovie: true,
        },
      }),
    });
  }

  /**
   * Trigger a search for a movie
   */
  async searchMovie(movieId: number): Promise<{ id: number }> {
    return this['request']<{ id: number }>('/command', {
      method: 'POST',
      body: JSON.stringify({
        name: 'MoviesSearch',
        movieIds: [movieId],
      }),
    });
  }

  /**
   * Trigger a search for multiple movies at once
   */
  async searchMoviesBulk(movieIds: number[]): Promise<{ id: number }> {
    return this['request']<{ id: number }>('/command', {
      method: 'POST',
      body: JSON.stringify({
        name: 'MoviesSearch',
        movieIds,
      }),
    });
  }

  /**
   * Update a movie (PUT). Used to change qualityProfileId, monitored, tags, etc.
   */
  async updateMovie(movie: Movie): Promise<Movie> {
    return this['request']<Movie>(`/movie/${pathId(movie.id)}`, {
      method: 'PUT',
      body: JSON.stringify(movie),
    });
  }

  /**
   * Delete an item from the download queue
   */
  async deleteQueueItem(queueId: number, options: { removeFromClient?: boolean; blocklist?: boolean } = {}): Promise<void> {
    const params = new URLSearchParams();
    if (options.removeFromClient) params.append('removeFromClient', 'true');
    if (options.blocklist) params.append('blocklist', 'true');
    const query = params.toString() ? `?${params.toString()}` : '';
    await this['request']<void>(`/queue/${pathId(queueId)}${query}`, {
      method: 'DELETE',
    });
  }

  /**
   * Trigger a refresh for a specific movie
   */
  async refreshMovie(movieId: number): Promise<{ id: number }> {
    return this['request']<{ id: number }>('/command', {
      method: 'POST',
      body: JSON.stringify({
        name: 'RefreshMovie',
        movieIds: [movieId],
      }),
    });
  }
}

export class LidarrClient extends ArrClient {
  constructor(config: ArrConfig) {
    super('lidarr', config);
    this.apiVersion = 'v1';
  }

  /**
   * Get all artists
   */
  async getArtists(): Promise<Artist[]> {
    return this['request']<Artist[]>('/artist');
  }

  /**
   * Get a specific artist
   */
  async getArtistById(id: number): Promise<Artist> {
    return this['request']<Artist>(`/artist/${pathId(id)}`);
  }

  /**
   * Search for artists
   */
  async searchArtists(term: string): Promise<SearchResult[]> {
    return this['request']<SearchResult[]>(`/artist/lookup?term=${encodeURIComponent(term)}`);
  }

  /**
   * Add an artist
   */
  async addArtist(artist: Partial<Artist> & { foreignArtistId: string; rootFolderPath: string; qualityProfileId: number; metadataProfileId: number }): Promise<Artist> {
    return this['request']<Artist>('/artist', {
      method: 'POST',
      body: JSON.stringify({
        ...artist,
        monitored: artist.monitored ?? true,
        addOptions: {
          searchForMissingAlbums: true,
        },
      }),
    });
  }

  /**
   * Get all albums, optionally filtered by artist
   */
  async getAlbums(artistId?: number): Promise<Album[]> {
    const url = artistId ? `/album?artistId=${pathId(artistId)}` : '/album';
    return this['request']<Album[]>(url);
  }

  /**
   * Get a specific album
   */
  async getAlbumById(id: number): Promise<Album> {
    return this['request']<Album>(`/album/${pathId(id)}`);
  }

  /**
   * Search for missing albums for an artist
   */
  async searchMissingAlbums(artistId: number): Promise<{ id: number }> {
    return this['request']<{ id: number }>('/command', {
      method: 'POST',
      body: JSON.stringify({
        name: 'ArtistSearch',
        artistId,
      }),
    });
  }

  /**
   * Search for a specific album
   */
  async searchAlbum(albumId: number): Promise<{ id: number }> {
    return this['request']<{ id: number }>('/command', {
      method: 'POST',
      body: JSON.stringify({
        name: 'AlbumSearch',
        albumIds: [albumId],
      }),
    });
  }

  /**
   * Get calendar (upcoming album releases)
   */
  async getCalendar(start?: string, end?: string): Promise<Album[]> {
    const params = new URLSearchParams();
    if (start) params.append('start', start);
    if (end) params.append('end', end);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this['request']<Album[]>(`/calendar${query}`);
  }

  /**
   * Get metadata profiles
   */
  async getMetadataProfiles(): Promise<MetadataProfile[]> {
    return this['request']<MetadataProfile[]>('/metadataprofile');
  }

  async getAlbumHistory(artistId: number, albumId: number, eventType?: number): Promise<HistoryRecord[]> {
    const params = new URLSearchParams({ artistId: pathId(artistId), albumId: pathId(albumId) });
    if (eventType !== undefined) params.set('eventType', String(eventType));
    return this.request<HistoryRecord[]>(`/history/artist?${params}`);
  }

  async getTrackFiles(albumId: number): Promise<LidarrTrackFile[]> {
    return this.request<LidarrTrackFile[]>(`/trackfile?albumId=${pathId(albumId)}`);
  }

  async deleteTrackFile(trackFileId: number): Promise<void> {
    await this.request<unknown>(`/trackfile/${pathId(trackFileId)}`, { method: 'DELETE' });
  }
}

export interface IndexerStats {
  id: number;
  indexerId: number;
  indexerName: string;
  averageResponseTime: number;
  numberOfQueries: number;
  numberOfGrabs: number;
  numberOfRssQueries: number;
  numberOfAuthQueries: number;
  numberOfFailedQueries: number;
  numberOfFailedGrabs: number;
  numberOfFailedRssQueries: number;
  numberOfFailedAuthQueries: number;
}

export class ProwlarrClient extends ArrClient {
  constructor(config: ArrConfig) {
    super('prowlarr', config);
    this.apiVersion = 'v1';
  }

  /**
   * Get all indexers
   */
  async getIndexers(): Promise<Indexer[]> {
    return this['request']<Indexer[]>('/indexer');
  }

  /**
   * Test all indexers
   */
  async testAllIndexers(): Promise<Array<{ id: number; isValid: boolean; validationFailures: Array<{ propertyName: string; errorMessage: string }> }>> {
    return this['request']<Array<{ id: number; isValid: boolean; validationFailures: Array<{ propertyName: string; errorMessage: string }> }>>('/indexer/testall', { method: 'POST' });
  }

  /**
   * Test a specific indexer
   */
  async testIndexer(indexerId: number): Promise<{ id: number; isValid: boolean; validationFailures: Array<{ propertyName: string; errorMessage: string }> }> {
    return this['request']<{ id: number; isValid: boolean; validationFailures: Array<{ propertyName: string; errorMessage: string }> }>(`/indexer/${pathId(indexerId)}/test`, { method: 'POST' });
  }

  /**
   * Get indexer statistics
   */
  async getIndexerStats(): Promise<{ indexers: IndexerStats[] }> {
    return this['request']<{ indexers: IndexerStats[] }>('/indexerstats');
  }

  /**
   * Search across all indexers
   */
  async search(query: string, categories?: number[]): Promise<unknown[]> {
    const params = new URLSearchParams({ query });
    if (categories) {
      categories.forEach(c => params.append('categories', c.toString()));
    }
    return this['request']<unknown[]>(`/search?${params.toString()}`);
  }
}
