export type History = {
    date: string;
    max: number | null;
    min: number | null;
    rain: number | null;
    wind: number | null;
    units: Record<string, string>;
    timezone: string;
};
export type Alert = {
    id: string;
    title: string;
    severity: string;
    description: string;
    instruction: string;
    expires: string | null;
};
export type Alerts = {
    supported: boolean;
    source: string;
    alerts: Alert[];
    note: string;
};
export type Radar = {
    frames: {
        time: number;
        url: string;
    }[];
};
export type AdminStats = {
    requests: number;
    failures: number;
    cache_hits: number;
    cache_misses: number;
    active_users: number;
    users: number;
    top_locations: {
        name: string;
        count: number;
    }[];
    recent_failures: {
        endpoint: string;
        status: number;
        created_at: string;
    }[];
};
