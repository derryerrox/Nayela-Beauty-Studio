create table public.nayela_requests (
 reference uuid primary key,
 service smallint not null check(service between 0 and 3),
 preference text not null check(preference in ('sample-am','sample-pm')),
 fictional boolean not null default true check(fictional),
 status text not null default 'pending' check(status in ('pending','approved','declined')),
 notification text not null default 'queued' check(notification in ('queued','sending','accepted','failed')),
 created_at timestamptz not null default now()
);
alter table public.nayela_requests enable row level security;
revoke all on public.nayela_requests from public, anon, authenticated;
grant select,insert,update on public.nayela_requests to service_role;
