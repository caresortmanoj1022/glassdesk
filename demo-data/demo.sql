--
-- PostgreSQL database dump
--

\restrict MJ1UWLtpvY3NWF8riCKRL4PBSTH4MpH8tREnd8JoFjgyV7ccELgm4NXBOze2Q9d

-- Dumped from database version 17.12
-- Dumped by pg_dump version 17.12

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.vehicles DROP CONSTRAINT IF EXISTS vehicles_customer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.user_locations DROP CONSTRAINT IF EXISTS user_locations_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.user_locations DROP CONSTRAINT IF EXISTS user_locations_location_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_transfers DROP CONSTRAINT IF EXISTS stock_transfers_to_location_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_transfers DROP CONSTRAINT IF EXISTS stock_transfers_from_location_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_transfer_lines DROP CONSTRAINT IF EXISTS stock_transfer_lines_transfer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_transfer_lines DROP CONSTRAINT IF EXISTS stock_transfer_lines_item_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_settings DROP CONSTRAINT IF EXISTS stock_settings_location_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_settings DROP CONSTRAINT IF EXISTS stock_settings_item_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_movements DROP CONSTRAINT IF EXISTS stock_movements_transfer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_movements DROP CONSTRAINT IF EXISTS stock_movements_location_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_movements DROP CONSTRAINT IF EXISTS stock_movements_job_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_movements DROP CONSTRAINT IF EXISTS stock_movements_item_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_movements DROP CONSTRAINT IF EXISTS stock_movements_count_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_counts DROP CONSTRAINT IF EXISTS stock_counts_location_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_count_lines DROP CONSTRAINT IF EXISTS stock_count_lines_item_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stock_count_lines DROP CONSTRAINT IF EXISTS stock_count_lines_count_id_fkey;
ALTER TABLE IF EXISTS ONLY public.sessions DROP CONSTRAINT IF EXISTS sessions_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.sessions DROP CONSTRAINT IF EXISTS sessions_acting_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.payments DROP CONSTRAINT IF EXISTS payments_location_id_fkey;
ALTER TABLE IF EXISTS ONLY public.payments DROP CONSTRAINT IF EXISTS payments_customer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.payment_allocations DROP CONSTRAINT IF EXISTS payment_allocations_payment_id_fkey;
ALTER TABLE IF EXISTS ONLY public.payment_allocations DROP CONSTRAINT IF EXISTS payment_allocations_invoice_id_fkey;
ALTER TABLE IF EXISTS ONLY public.locations DROP CONSTRAINT IF EXISTS locations_default_tax_rate_id_fkey;
ALTER TABLE IF EXISTS ONLY public.jobs DROP CONSTRAINT IF EXISTS jobs_vehicle_id_fkey;
ALTER TABLE IF EXISTS ONLY public.jobs DROP CONSTRAINT IF EXISTS jobs_price_tier_id_fkey;
ALTER TABLE IF EXISTS ONLY public.jobs DROP CONSTRAINT IF EXISTS jobs_location_id_fkey;
ALTER TABLE IF EXISTS ONLY public.jobs DROP CONSTRAINT IF EXISTS jobs_customer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.jobs DROP CONSTRAINT IF EXISTS jobs_assigned_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.job_status_changes DROP CONSTRAINT IF EXISTS job_status_changes_job_id_fkey;
ALTER TABLE IF EXISTS ONLY public.job_photos DROP CONSTRAINT IF EXISTS job_photos_job_id_fkey;
ALTER TABLE IF EXISTS ONLY public.job_notes DROP CONSTRAINT IF EXISTS job_notes_job_id_fkey;
ALTER TABLE IF EXISTS ONLY public.job_lines DROP CONSTRAINT IF EXISTS job_lines_job_id_fkey;
ALTER TABLE IF EXISTS ONLY public.job_lines DROP CONSTRAINT IF EXISTS job_lines_catalog_item_id_fkey;
ALTER TABLE IF EXISTS ONLY public.invoices DROP CONSTRAINT IF EXISTS invoices_location_id_fkey;
ALTER TABLE IF EXISTS ONLY public.invoices DROP CONSTRAINT IF EXISTS invoices_job_id_fkey;
ALTER TABLE IF EXISTS ONLY public.invoices DROP CONSTRAINT IF EXISTS invoices_customer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.invoice_lines DROP CONSTRAINT IF EXISTS invoice_lines_invoice_id_fkey;
ALTER TABLE IF EXISTS ONLY public.customers DROP CONSTRAINT IF EXISTS customers_price_tier_id_fkey;
ALTER TABLE IF EXISTS ONLY public.catalog_items DROP CONSTRAINT IF EXISTS catalog_items_disclaimer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.catalog_item_prices DROP CONSTRAINT IF EXISTS catalog_item_prices_price_tier_id_fkey;
ALTER TABLE IF EXISTS ONLY public.catalog_item_prices DROP CONSTRAINT IF EXISTS catalog_item_prices_item_id_fkey;
ALTER TABLE IF EXISTS ONLY public.business_settings DROP CONSTRAINT IF EXISTS business_settings_default_disclaimer_id_fkey;
DROP TRIGGER IF EXISTS stock_transfers_append_only ON public.stock_transfers;
DROP TRIGGER IF EXISTS stock_transfer_lines_append_only ON public.stock_transfer_lines;
DROP TRIGGER IF EXISTS stock_movements_no_update_delete ON public.stock_movements;
DROP TRIGGER IF EXISTS audit_logs_no_update_delete ON public.audit_logs;
DROP INDEX IF EXISTS public.vehicles_vin_idx;
DROP INDEX IF EXISTS public.vehicles_customer_id_idx;
DROP INDEX IF EXISTS public.users_email_key;
DROP INDEX IF EXISTS public.user_locations_location_id_idx;
DROP INDEX IF EXISTS public.tax_rates_code_key;
DROP INDEX IF EXISTS public.stock_transfers_to_location_id_created_at_idx;
DROP INDEX IF EXISTS public.stock_transfers_number_key;
DROP INDEX IF EXISTS public.stock_transfers_from_location_id_created_at_idx;
DROP INDEX IF EXISTS public.stock_movements_transfer_id_idx;
DROP INDEX IF EXISTS public.stock_movements_location_id_item_id_created_at_idx;
DROP INDEX IF EXISTS public.stock_movements_job_id_idx;
DROP INDEX IF EXISTS public.stock_movements_count_id_idx;
DROP INDEX IF EXISTS public.stock_counts_number_key;
DROP INDEX IF EXISTS public.stock_counts_location_id_status_idx;
DROP INDEX IF EXISTS public.sessions_user_id_idx;
DROP INDEX IF EXISTS public.price_tiers_code_key;
DROP INDEX IF EXISTS public.payments_location_id_received_at_idx;
DROP INDEX IF EXISTS public.payments_customer_id_received_at_idx;
DROP INDEX IF EXISTS public.payment_allocations_payment_id_invoice_id_key;
DROP INDEX IF EXISTS public.payment_allocations_invoice_id_idx;
DROP INDEX IF EXISTS public.locations_code_key;
DROP INDEX IF EXISTS public.jobs_number_key;
DROP INDEX IF EXISTS public.jobs_location_id_status_idx;
DROP INDEX IF EXISTS public.jobs_location_id_scheduled_start_idx;
DROP INDEX IF EXISTS public.jobs_customer_id_idx;
DROP INDEX IF EXISTS public.job_status_changes_job_id_idx;
DROP INDEX IF EXISTS public.job_photos_job_id_idx;
DROP INDEX IF EXISTS public.job_notes_job_id_idx;
DROP INDEX IF EXISTS public.job_lines_job_id_idx;
DROP INDEX IF EXISTS public.invoices_one_active_per_job;
DROP INDEX IF EXISTS public.invoices_number_key;
DROP INDEX IF EXISTS public.invoices_location_id_status_idx;
DROP INDEX IF EXISTS public.invoices_job_id_idx;
DROP INDEX IF EXISTS public.invoices_customer_id_issue_date_idx;
DROP INDEX IF EXISTS public.invoice_lines_invoice_id_idx;
DROP INDEX IF EXISTS public.customers_phone_idx;
DROP INDEX IF EXISTS public.customers_display_name_idx;
DROP INDEX IF EXISTS public.catalog_items_code_key;
DROP INDEX IF EXISTS public.audit_logs_occurred_at_idx;
DROP INDEX IF EXISTS public.audit_logs_location_id_occurred_at_idx;
DROP INDEX IF EXISTS public.audit_logs_entity_type_entity_id_idx;
ALTER TABLE IF EXISTS ONLY public.vehicles DROP CONSTRAINT IF EXISTS vehicles_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.user_locations DROP CONSTRAINT IF EXISTS user_locations_pkey;
ALTER TABLE IF EXISTS ONLY public.tax_rates DROP CONSTRAINT IF EXISTS tax_rates_pkey;
ALTER TABLE IF EXISTS ONLY public.stock_transfers DROP CONSTRAINT IF EXISTS stock_transfers_pkey;
ALTER TABLE IF EXISTS ONLY public.stock_transfer_lines DROP CONSTRAINT IF EXISTS stock_transfer_lines_pkey;
ALTER TABLE IF EXISTS ONLY public.stock_settings DROP CONSTRAINT IF EXISTS stock_settings_pkey;
ALTER TABLE IF EXISTS ONLY public.stock_movements DROP CONSTRAINT IF EXISTS stock_movements_pkey;
ALTER TABLE IF EXISTS ONLY public.stock_counts DROP CONSTRAINT IF EXISTS stock_counts_pkey;
ALTER TABLE IF EXISTS ONLY public.stock_count_lines DROP CONSTRAINT IF EXISTS stock_count_lines_pkey;
ALTER TABLE IF EXISTS ONLY public.sessions DROP CONSTRAINT IF EXISTS sessions_pkey;
ALTER TABLE IF EXISTS ONLY public.price_tiers DROP CONSTRAINT IF EXISTS price_tiers_pkey;
ALTER TABLE IF EXISTS ONLY public.payments DROP CONSTRAINT IF EXISTS payments_pkey;
ALTER TABLE IF EXISTS ONLY public.payment_allocations DROP CONSTRAINT IF EXISTS payment_allocations_pkey;
ALTER TABLE IF EXISTS ONLY public.number_sequences DROP CONSTRAINT IF EXISTS number_sequences_pkey;
ALTER TABLE IF EXISTS ONLY public.locations DROP CONSTRAINT IF EXISTS locations_pkey;
ALTER TABLE IF EXISTS ONLY public.jobs DROP CONSTRAINT IF EXISTS jobs_pkey;
ALTER TABLE IF EXISTS ONLY public.job_status_changes DROP CONSTRAINT IF EXISTS job_status_changes_pkey;
ALTER TABLE IF EXISTS ONLY public.job_photos DROP CONSTRAINT IF EXISTS job_photos_pkey;
ALTER TABLE IF EXISTS ONLY public.job_notes DROP CONSTRAINT IF EXISTS job_notes_pkey;
ALTER TABLE IF EXISTS ONLY public.job_lines DROP CONSTRAINT IF EXISTS job_lines_pkey;
ALTER TABLE IF EXISTS ONLY public.invoices DROP CONSTRAINT IF EXISTS invoices_pkey;
ALTER TABLE IF EXISTS ONLY public.invoice_lines DROP CONSTRAINT IF EXISTS invoice_lines_pkey;
ALTER TABLE IF EXISTS ONLY public.disclaimers DROP CONSTRAINT IF EXISTS disclaimers_pkey;
ALTER TABLE IF EXISTS ONLY public.customers DROP CONSTRAINT IF EXISTS customers_pkey;
ALTER TABLE IF EXISTS ONLY public.catalog_items DROP CONSTRAINT IF EXISTS catalog_items_pkey;
ALTER TABLE IF EXISTS ONLY public.catalog_item_prices DROP CONSTRAINT IF EXISTS catalog_item_prices_pkey;
ALTER TABLE IF EXISTS ONLY public.business_settings DROP CONSTRAINT IF EXISTS business_settings_pkey;
ALTER TABLE IF EXISTS ONLY public.audit_logs DROP CONSTRAINT IF EXISTS audit_logs_pkey;
ALTER TABLE IF EXISTS ONLY public._prisma_migrations DROP CONSTRAINT IF EXISTS _prisma_migrations_pkey;
ALTER TABLE IF EXISTS public.audit_logs ALTER COLUMN id DROP DEFAULT;
DROP TABLE IF EXISTS public.vehicles;
DROP TABLE IF EXISTS public.users;
DROP TABLE IF EXISTS public.user_locations;
DROP TABLE IF EXISTS public.tax_rates;
DROP TABLE IF EXISTS public.stock_transfers;
DROP TABLE IF EXISTS public.stock_transfer_lines;
DROP TABLE IF EXISTS public.stock_settings;
DROP TABLE IF EXISTS public.stock_movements;
DROP TABLE IF EXISTS public.stock_counts;
DROP TABLE IF EXISTS public.stock_count_lines;
DROP TABLE IF EXISTS public.sessions;
DROP TABLE IF EXISTS public.price_tiers;
DROP TABLE IF EXISTS public.payments;
DROP TABLE IF EXISTS public.payment_allocations;
DROP TABLE IF EXISTS public.number_sequences;
DROP TABLE IF EXISTS public.locations;
DROP TABLE IF EXISTS public.jobs;
DROP TABLE IF EXISTS public.job_status_changes;
DROP TABLE IF EXISTS public.job_photos;
DROP TABLE IF EXISTS public.job_notes;
DROP TABLE IF EXISTS public.job_lines;
DROP TABLE IF EXISTS public.invoices;
DROP TABLE IF EXISTS public.invoice_lines;
DROP TABLE IF EXISTS public.disclaimers;
DROP TABLE IF EXISTS public.customers;
DROP TABLE IF EXISTS public.catalog_items;
DROP TABLE IF EXISTS public.catalog_item_prices;
DROP TABLE IF EXISTS public.business_settings;
DROP SEQUENCE IF EXISTS public.audit_logs_id_seq;
DROP TABLE IF EXISTS public.audit_logs;
DROP TABLE IF EXISTS public._prisma_migrations;
DROP FUNCTION IF EXISTS public.stock_transfers_append_only();
DROP FUNCTION IF EXISTS public.stock_movements_append_only();
DROP FUNCTION IF EXISTS public.audit_logs_append_only();
DROP TYPE IF EXISTS public.stock_movement_type;
DROP TYPE IF EXISTS public.stock_count_status;
DROP TYPE IF EXISTS public.role;
DROP TYPE IF EXISTS public.payment_method;
DROP TYPE IF EXISTS public.job_status;
DROP TYPE IF EXISTS public.item_kind;
DROP TYPE IF EXISTS public.invoice_status;
DROP TYPE IF EXISTS public.customer_type;
--
-- Name: customer_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.customer_type AS ENUM (
    'RETAIL',
    'BUSINESS'
);


--
-- Name: invoice_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.invoice_status AS ENUM (
    'ISSUED',
    'PARTIALLY_PAID',
    'PAID',
    'VOID'
);


--
-- Name: item_kind; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.item_kind AS ENUM (
    'SERVICE',
    'PART'
);


--
-- Name: job_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.job_status AS ENUM (
    'QUOTE',
    'SCHEDULED',
    'IN_PROGRESS',
    'COMPLETED',
    'INVOICED',
    'PAID',
    'CANCELLED'
);


--
-- Name: payment_method; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.payment_method AS ENUM (
    'CASH',
    'DEBIT',
    'CREDIT_CARD',
    'CHEQUE',
    'E_TRANSFER',
    'OTHER'
);


--
-- Name: role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.role AS ENUM (
    'OWNER',
    'MANAGER',
    'TECHNICIAN',
    'SHARED_DEVICE'
);


--
-- Name: stock_count_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.stock_count_status AS ENUM (
    'OPEN',
    'POSTED',
    'CANCELLED'
);


--
-- Name: stock_movement_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.stock_movement_type AS ENUM (
    'ADJUSTMENT',
    'JOB',
    'COUNT',
    'TRANSFER'
);


--
-- Name: audit_logs_append_only(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.audit_logs_append_only() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs is append-only';
END;
$$;


--
-- Name: stock_movements_append_only(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.stock_movements_append_only() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  RAISE EXCEPTION 'stock_movements is append-only';
END;
$$;


--
-- Name: stock_transfers_append_only(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.stock_transfers_append_only() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  RAISE EXCEPTION '% is append-only', TG_TABLE_NAME;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_logs (
    id bigint NOT NULL,
    occurred_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    user_id uuid,
    acting_user_id uuid,
    location_id uuid,
    entity_type text NOT NULL,
    entity_id text NOT NULL,
    action text NOT NULL,
    before jsonb,
    after jsonb,
    ip_address text,
    request_id text
);


--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.audit_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: business_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.business_settings (
    id integer DEFAULT 1 NOT NULL,
    legal_name text NOT NULL,
    display_name text NOT NULL,
    gst_number text,
    phone text,
    email text,
    address_line1 text,
    address_line2 text,
    city text,
    province text DEFAULT 'AB'::text NOT NULL,
    postal_code text,
    currency text DEFAULT 'CAD'::text NOT NULL,
    timezone text DEFAULT 'America/Edmonton'::text NOT NULL,
    default_payment_terms_days integer DEFAULT 30 NOT NULL,
    default_disclaimer_id uuid,
    updated_at timestamp(3) with time zone NOT NULL,
    CONSTRAINT business_settings_single_row CHECK ((id = 1))
);


--
-- Name: catalog_item_prices; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.catalog_item_prices (
    item_id uuid NOT NULL,
    price_tier_id uuid NOT NULL,
    price_cents integer NOT NULL
);


--
-- Name: catalog_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.catalog_items (
    id uuid NOT NULL,
    kind public.item_kind NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    description text,
    unit text DEFAULT 'each'::text NOT NULL,
    default_price_cents integer NOT NULL,
    taxable boolean DEFAULT true NOT NULL,
    track_inventory boolean DEFAULT false NOT NULL,
    disclaimer_id uuid,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) with time zone NOT NULL,
    deleted_at timestamp(3) with time zone
);


--
-- Name: customers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.customers (
    id uuid NOT NULL,
    type public.customer_type NOT NULL,
    company_name text,
    first_name text,
    last_name text,
    display_name text NOT NULL,
    email text,
    phone text,
    alt_phone text,
    address_line1 text,
    address_line2 text,
    city text,
    province text,
    postal_code text,
    gst_number text,
    tax_exempt boolean DEFAULT false NOT NULL,
    tax_exempt_reason text,
    price_tier_id uuid,
    payment_terms_days integer,
    po_required boolean DEFAULT false NOT NULL,
    notes text,
    legacy_ref text,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) with time zone NOT NULL,
    deleted_at timestamp(3) with time zone
);


--
-- Name: disclaimers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.disclaimers (
    id uuid NOT NULL,
    name text NOT NULL,
    body text NOT NULL,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) with time zone NOT NULL,
    deleted_at timestamp(3) with time zone
);


--
-- Name: invoice_lines; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.invoice_lines (
    id uuid NOT NULL,
    invoice_id uuid NOT NULL,
    sort_order integer NOT NULL,
    kind public.item_kind NOT NULL,
    code text,
    description text NOT NULL,
    quantity numeric(10,3) NOT NULL,
    unit_price_cents integer NOT NULL,
    taxable boolean NOT NULL,
    tax_code text,
    tax_rate_bps integer NOT NULL,
    line_subtotal_cents integer NOT NULL,
    line_tax_cents integer NOT NULL,
    line_total_cents integer NOT NULL
);


--
-- Name: invoices; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.invoices (
    id uuid NOT NULL,
    number integer NOT NULL,
    location_id uuid NOT NULL,
    job_id uuid NOT NULL,
    customer_id uuid NOT NULL,
    status public.invoice_status DEFAULT 'ISSUED'::public.invoice_status NOT NULL,
    issue_date date NOT NULL,
    due_date date NOT NULL,
    po_number text,
    customer_gst_number text,
    business_gst_number text,
    bill_to_name text NOT NULL,
    bill_to_address text,
    bill_to_email text,
    vehicle_description text,
    vin text,
    disclaimer_text text,
    notes text,
    subtotal_cents integer NOT NULL,
    tax_cents integer NOT NULL,
    total_cents integer NOT NULL,
    amount_paid_cents integer DEFAULT 0 NOT NULL,
    voided_at timestamp(3) with time zone,
    voided_by_id uuid,
    void_reason text,
    created_by_id uuid NOT NULL,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) with time zone NOT NULL
);


--
-- Name: job_lines; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.job_lines (
    id uuid NOT NULL,
    job_id uuid NOT NULL,
    sort_order integer NOT NULL,
    catalog_item_id uuid,
    kind public.item_kind NOT NULL,
    code text,
    description text NOT NULL,
    quantity numeric(10,3) NOT NULL,
    unit_price_cents integer NOT NULL,
    taxable boolean NOT NULL,
    tax_code text,
    tax_rate_bps integer DEFAULT 0 NOT NULL,
    line_subtotal_cents integer NOT NULL,
    line_tax_cents integer NOT NULL,
    line_total_cents integer NOT NULL
);


--
-- Name: job_notes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.job_notes (
    id uuid NOT NULL,
    job_id uuid NOT NULL,
    author_id uuid NOT NULL,
    body text NOT NULL,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp(3) with time zone
);


--
-- Name: job_photos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.job_photos (
    id uuid NOT NULL,
    job_id uuid NOT NULL,
    storage_key text NOT NULL,
    file_name text NOT NULL,
    mime_type text NOT NULL,
    size_bytes integer NOT NULL,
    caption text,
    uploaded_by_id uuid NOT NULL,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp(3) with time zone
);


--
-- Name: job_status_changes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.job_status_changes (
    id uuid NOT NULL,
    job_id uuid NOT NULL,
    from_status public.job_status,
    to_status public.job_status NOT NULL,
    reason text,
    changed_by_id uuid NOT NULL,
    changed_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.jobs (
    id uuid NOT NULL,
    number integer NOT NULL,
    location_id uuid NOT NULL,
    customer_id uuid NOT NULL,
    vehicle_id uuid,
    status public.job_status DEFAULT 'QUOTE'::public.job_status NOT NULL,
    price_tier_id uuid,
    po_number text,
    customer_gst_number text,
    scheduled_start timestamp(3) with time zone,
    scheduled_end timestamp(3) with time zone,
    is_drop_off boolean DEFAULT false NOT NULL,
    assigned_user_id uuid,
    customer_notes text,
    subtotal_cents integer DEFAULT 0 NOT NULL,
    tax_cents integer DEFAULT 0 NOT NULL,
    total_cents integer DEFAULT 0 NOT NULL,
    quote_expires_at timestamp(3) with time zone,
    started_at timestamp(3) with time zone,
    completed_at timestamp(3) with time zone,
    cancelled_at timestamp(3) with time zone,
    cancel_reason text,
    created_by_id uuid NOT NULL,
    legacy_ref text,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) with time zone NOT NULL,
    deleted_at timestamp(3) with time zone
);


--
-- Name: locations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.locations (
    id uuid NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    timezone text DEFAULT 'America/Edmonton'::text NOT NULL,
    phone text,
    email text,
    address_line1 text,
    address_line2 text,
    city text,
    province text DEFAULT 'AB'::text NOT NULL,
    postal_code text,
    default_tax_rate_id uuid NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) with time zone NOT NULL,
    deleted_at timestamp(3) with time zone,
    closes_at text DEFAULT '17:00'::text NOT NULL,
    open_days integer[] DEFAULT ARRAY[0, 1, 2, 3, 4, 5, 6],
    opens_at text DEFAULT '08:30'::text NOT NULL
);


--
-- Name: number_sequences; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.number_sequences (
    key text NOT NULL,
    next_value integer NOT NULL
);


--
-- Name: payment_allocations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_allocations (
    id uuid NOT NULL,
    payment_id uuid NOT NULL,
    invoice_id uuid NOT NULL,
    amount_cents integer NOT NULL,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT payment_allocations_amount_positive CHECK ((amount_cents > 0))
);


--
-- Name: payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payments (
    id uuid NOT NULL,
    location_id uuid NOT NULL,
    customer_id uuid NOT NULL,
    method public.payment_method NOT NULL,
    amount_cents integer NOT NULL,
    received_at timestamp(3) with time zone NOT NULL,
    reference text,
    notes text,
    recorded_by_id uuid NOT NULL,
    voided_at timestamp(3) with time zone,
    voided_by_id uuid,
    void_reason text,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) with time zone NOT NULL,
    CONSTRAINT payments_amount_positive CHECK ((amount_cents > 0))
);


--
-- Name: price_tiers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.price_tiers (
    id uuid NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    is_default boolean DEFAULT false NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) with time zone NOT NULL,
    deleted_at timestamp(3) with time zone
);


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sessions (
    id text NOT NULL,
    user_id uuid NOT NULL,
    acting_user_id uuid,
    active_location_id uuid,
    ip_address text,
    user_agent text,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    last_seen_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    expires_at timestamp(3) with time zone NOT NULL,
    revoked_at timestamp(3) with time zone
);


--
-- Name: stock_count_lines; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_count_lines (
    count_id uuid NOT NULL,
    item_id uuid NOT NULL,
    counted numeric(10,3),
    counted_at timestamp(3) with time zone,
    counted_by_id uuid,
    expected numeric(10,3),
    difference numeric(10,3),
    value_cents integer
);


--
-- Name: stock_counts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_counts (
    id uuid NOT NULL,
    number integer NOT NULL,
    location_id uuid NOT NULL,
    status public.stock_count_status DEFAULT 'OPEN'::public.stock_count_status NOT NULL,
    note text,
    created_by_id uuid NOT NULL,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) with time zone NOT NULL,
    posted_at timestamp(3) with time zone,
    posted_by_id uuid,
    cancelled_at timestamp(3) with time zone,
    cancelled_by_id uuid
);


--
-- Name: stock_movements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_movements (
    id uuid NOT NULL,
    location_id uuid NOT NULL,
    item_id uuid NOT NULL,
    type public.stock_movement_type NOT NULL,
    quantity numeric(10,3) NOT NULL,
    value_cents integer NOT NULL,
    reason text,
    note text,
    job_id uuid,
    created_by_id uuid NOT NULL,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    count_id uuid,
    transfer_id uuid
);


--
-- Name: stock_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_settings (
    location_id uuid NOT NULL,
    item_id uuid NOT NULL,
    min_quantity numeric(10,3) DEFAULT 0 NOT NULL,
    updated_at timestamp(3) with time zone NOT NULL
);


--
-- Name: stock_transfer_lines; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_transfer_lines (
    transfer_id uuid NOT NULL,
    item_id uuid NOT NULL,
    quantity numeric(10,3) NOT NULL,
    value_cents integer NOT NULL
);


--
-- Name: stock_transfers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stock_transfers (
    id uuid NOT NULL,
    number integer NOT NULL,
    from_location_id uuid NOT NULL,
    to_location_id uuid NOT NULL,
    note text,
    created_by_id uuid NOT NULL,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: tax_rates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tax_rates (
    id uuid NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    rate_bps integer NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) with time zone NOT NULL
);


--
-- Name: user_locations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.user_locations (
    user_id uuid NOT NULL,
    location_id uuid NOT NULL,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id uuid NOT NULL,
    email text NOT NULL,
    name text NOT NULL,
    password_hash text NOT NULL,
    pin_hash text,
    role public.role NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    failed_login_count integer DEFAULT 0 NOT NULL,
    locked_until timestamp(3) with time zone,
    failed_pin_count integer DEFAULT 0 NOT NULL,
    pin_locked_until timestamp(3) with time zone,
    last_login_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) with time zone NOT NULL,
    deleted_at timestamp(3) with time zone
);


--
-- Name: vehicles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.vehicles (
    id uuid NOT NULL,
    customer_id uuid NOT NULL,
    year integer,
    make text,
    model text,
    "trim" text,
    vin text,
    license_plate text,
    colour text,
    notes text,
    created_at timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) with time zone NOT NULL,
    deleted_at timestamp(3) with time zone
);


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
d7c231f0-2a03-496c-8b47-01021628d66f	028b22c45f01d7aeeb40eb307161e81e249aa1f65c05526bb9ea73e008eb6b18	2026-12-02 11:05:50.429302+05:30	20261202053535_init	\N	\N	2026-12-02 11:05:50.243368+05:30	1
e7370947-7d49-400f-98f7-827ab6e96c74	c3c73243074306aae7aa1f13230c6c3189aedaeffce3b3e4ab4584528126cb03	2026-12-16 15:54:54.432446+05:30	20261216102454_stock_ledger	\N	\N	2026-12-16 15:54:54.332632+05:30	1
78f6438f-8c38-43a8-baf1-fe408d8e4c4b	728cbd77521ea9898f989543f73bd5dabd65efeaf3ab505d7880525bcce927b4	2026-12-16 15:55:23.31432+05:30	20261216102519_stock_ledger_append_only	\N	\N	2026-12-16 15:55:23.300665+05:30	1
ec53a899-7bc9-4639-868e-e8d12c5ea293	b621deb7f0b36728cf0977c779b45bcef4392214bf064245e13e62cd849fe6c1	2026-12-17 11:14:11.0395+05:30	20261217054400_stock_counts	\N	\N	2026-12-17 11:14:10.93786+05:30	1
8e38f15f-6731-4ba7-847b-d06edd74f8db	a70c1bc2133d6e4b9c278f461f592f498b15b2c28b962cf72ce3e36f701d1487	2026-12-17 13:08:45.575033+05:30	20261217073845_location_hours	\N	\N	2026-12-17 13:08:45.540929+05:30	1
d9a67932-6117-435c-9da6-aba8e4f9a70c	e37c7a1d8996d7b0071533296382dc17482e7b52efe2db50a18ec049fd27f709	2026-12-17 13:13:36.479119+05:30	20261217074328_stock_transfers	\N	\N	2026-12-17 13:13:36.394089+05:30	1
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.audit_logs (id, occurred_at, user_id, acting_user_id, location_id, entity_type, entity_id, action, before, after, ip_address, request_id) FROM stdin;
1	2026-12-02 13:01:24.095+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	e3fdd06f-44f5-497a-a633-deec2624c13f
2	2026-12-02 13:01:37.912+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	1292a27a-fd7d-4c14-b4c7-f7419faffeab
3	2026-12-02 13:01:37.918+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	26eb4fc8-3000-4b48-9cf2-3c52c7007d98
4	2026-12-02 13:02:07.825+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	9d7e89d3-6bab-4979-8133-ce2b6d898c00
5	2026-12-02 13:02:07.836+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	af605253-53dd-4861-80e3-92febfd1b5b7
6	2026-12-02 13:27:55.449+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	795ed9c9-bdd0-4f4c-992e-464417f33d36
7	2026-12-02 13:32:33.685+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	87834004-ad56-4a3a-92b2-49c45ec8f0dc
8	2026-12-02 13:36:07.953+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	a96649c4-929d-4622-8c9e-61bbd88bff1c
9	2026-12-02 17:10:29.112+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	428a7c07-5f50-4ef4-bcc7-d04dc9e1d594
10	2026-12-07 15:23:06.464+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	8c8cd2a8-674e-43eb-be63-e5e9f7727abb
11	2026-12-07 15:23:13.044+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	e6a4c3e6-9712-424b-b7fb-135eb2de78e9
12	2026-12-07 15:23:15.168+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	0f45b170-3d04-42cf-a6bb-65e51003d67b	create	\N	{"id": "0f45b170-3d04-42cf-a6bb-65e51003d67b", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637192002", "province": "AB", "createdAt": "2026-12-07T09:53:15.156Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:53:15.156Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637192002", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	0e36cc05-5bd0-4d41-afaa-9f957a41aa51
13	2026-12-07 15:23:17.989+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Vehicle	4633af72-9a9e-47b9-8fb3-1a120a6db3e7	create	\N	{"id": "4633af72-9a9e-47b9-8fb3-1a120a6db3e7", "vin": null, "make": "Toyota", "trim": null, "year": 2022, "model": "RAV4", "notes": null, "colour": null, "createdAt": "2026-12-07T09:53:17.969Z", "deletedAt": null, "updatedAt": "2026-12-07T09:53:17.969Z", "customerId": "0f45b170-3d04-42cf-a6bb-65e51003d67b", "licensePlate": null}	::1	e9d539a6-247d-472b-b92d-7763c39d939d
14	2026-12-07 15:23:20.46+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	0f45b170-3d04-42cf-a6bb-65e51003d67b	delete	{"id": "0f45b170-3d04-42cf-a6bb-65e51003d67b", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637192002", "province": "AB", "createdAt": "2026-12-07T09:53:15.156Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:53:15.156Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637192002", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	{"id": "0f45b170-3d04-42cf-a6bb-65e51003d67b", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637192002", "province": "AB", "createdAt": "2026-12-07T09:53:15.156Z", "deletedAt": "2026-12-07T09:53:20.454Z", "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:53:20.456Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637192002", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	eb0e66b4-f31b-4e47-9ab6-0c7198a7d5be
15	2026-12-07 15:23:29.311+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	4c70ba40-31fe-435e-acbf-936b0545b710
16	2026-12-07 15:23:35.767+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	fd1d7bf4-0f57-47e1-8721-8dd84436e338
17	2026-12-07 15:23:39.693+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	bcd9ad49-2016-4b6f-8f02-5dd4de56cfc6
18	2026-12-07 15:23:43.346+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	1bda130a-0748-4416-9108-a81235af05db
19	2026-12-07 15:23:45.403+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	6aa5369b-ac0a-4bc6-8aab-c234f6dd310b	create	\N	{"id": "6aa5369b-ac0a-4bc6-8aab-c234f6dd310b", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637222336", "province": "AB", "createdAt": "2026-12-07T09:53:45.400Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:53:45.400Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637222336", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	b461dc48-464e-4302-b6f3-c714839ec4ec
20	2026-12-07 15:23:46.147+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Vehicle	1a26d261-2977-4114-92f3-9d113e7f57b5	create	\N	{"id": "1a26d261-2977-4114-92f3-9d113e7f57b5", "vin": null, "make": "Toyota", "trim": null, "year": 2022, "model": "RAV4", "notes": null, "colour": null, "createdAt": "2026-12-07T09:53:46.144Z", "deletedAt": null, "updatedAt": "2026-12-07T09:53:46.144Z", "customerId": "6aa5369b-ac0a-4bc6-8aab-c234f6dd310b", "licensePlate": null}	::1	ee7a0902-d17b-48c8-9d04-81ecb565f802
21	2026-12-07 15:23:48.08+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	6aa5369b-ac0a-4bc6-8aab-c234f6dd310b	delete	{"id": "6aa5369b-ac0a-4bc6-8aab-c234f6dd310b", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637222336", "province": "AB", "createdAt": "2026-12-07T09:53:45.400Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:53:45.400Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637222336", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	{"id": "6aa5369b-ac0a-4bc6-8aab-c234f6dd310b", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637222336", "province": "AB", "createdAt": "2026-12-07T09:53:45.400Z", "deletedAt": "2026-12-07T09:53:48.075Z", "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:53:48.077Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637222336", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	35344900-6781-4dd7-ba74-6f90490dc807
22	2026-12-07 15:23:49.284+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	02da18a7-2266-49cc-a947-e918f39e1be8
23	2026-12-07 15:23:50.365+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	a3de61b4-453e-4ba5-9fdc-84700ea5d2c0
24	2026-12-07 15:23:50.906+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	::1	1fd3fdf9-f51c-4e52-8cf7-1b37cbd76c13
25	2026-12-07 15:23:53.094+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	7b53650c-fb02-433a-8046-f4b9ac560ac0
26	2026-12-07 15:23:54.338+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	d2886708-d46a-45bc-bd59-9b799814e410
27	2026-12-07 15:23:57.048+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	\N	\N	User	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	login	\N	\N	::1	4090e0bb-e27a-497d-a6d4-ea7168894595
28	2026-12-07 15:23:57.859+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_unlock	\N	\N	::1	892dc4f0-911e-4ae4-8dc4-a5d53d75bd80
30	2026-12-07 15:23:59.822+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	ee0500fa-04b4-40cd-a5f9-3aebe14c0d3c
31	2026-12-07 15:24:03.987+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	d9a66e8b-e298-4e89-b0fb-a2308d062da8
32	2026-12-07 15:24:07.332+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	a979d91e-5e0d-4911-8fe3-dbdc02c76121
33	2026-12-07 15:24:10.427+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	791c7aa6-d9e8-41d0-a906-5361dce5cf17
34	2026-12-07 15:24:12.669+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	6b0e6c26-fcb7-4bf7-aebf-f654a54e8af1	create	\N	{"id": "6b0e6c26-fcb7-4bf7-aebf-f654a54e8af1", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637249417", "province": "AB", "createdAt": "2026-12-07T09:54:12.664Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:54:12.664Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637249417", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	9cbb3af0-a027-4826-9840-d2a1f7b19936
36	2026-12-07 15:24:15.733+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	6b0e6c26-fcb7-4bf7-aebf-f654a54e8af1	delete	{"id": "6b0e6c26-fcb7-4bf7-aebf-f654a54e8af1", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637249417", "province": "AB", "createdAt": "2026-12-07T09:54:12.664Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:54:12.664Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637249417", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	{"id": "6b0e6c26-fcb7-4bf7-aebf-f654a54e8af1", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637249417", "province": "AB", "createdAt": "2026-12-07T09:54:12.664Z", "deletedAt": "2026-12-07T09:54:15.725Z", "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:54:15.727Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637249417", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	8b49d1b1-fb9e-43e6-86ca-37d35a4501f2
44	2026-12-07 15:24:24.782+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_lock	\N	\N	::1	c53e5358-77ad-4376-9029-ff9826f519f8
46	2026-12-07 15:24:35.5+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	27b47456-a1ee-4d85-9bfa-ed6e0b880fcf	reschedule	{"isDropOff": false, "scheduledEnd": "2026-12-14T22:30:00.000Z", "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "scheduledStart": "2026-12-14T20:30:00.000Z"}	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "scheduledStart": "2026-12-14T16:00:00.000Z"}	::1	e8923990-a99c-46a7-ad8c-382e77747d56
29	2026-12-07 15:23:58.017+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_lock	\N	\N	::1	e03b788e-4684-481f-8be5-62eefa9b0125
37	2026-12-07 15:24:17.002+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	f7aed914-d29b-4330-8891-8be01a75a601
38	2026-12-07 15:24:18.134+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	b45e3800-ab9e-4cdc-9029-b7e4c2542ec0
40	2026-12-07 15:24:20.188+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	b326b1e6-3657-4eb3-b113-5e530be3ad13
41	2026-12-07 15:24:21.448+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	12354a01-1526-4eb1-ab37-0c47c8a2f002
35	2026-12-07 15:24:13.677+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Vehicle	74e28c5e-998d-4920-adb1-225370424a6c	create	\N	{"id": "74e28c5e-998d-4920-adb1-225370424a6c", "vin": null, "make": "Toyota", "trim": null, "year": 2022, "model": "RAV4", "notes": null, "colour": null, "createdAt": "2026-12-07T09:54:13.674Z", "deletedAt": null, "updatedAt": "2026-12-07T09:54:13.674Z", "customerId": "6b0e6c26-fcb7-4bf7-aebf-f654a54e8af1", "licensePlate": null}	::1	f83bd007-33df-443f-afd3-edb841820103
39	2026-12-07 15:24:19.053+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	::1	5ca248a3-af77-42ba-9865-30b009d6ca95
42	2026-12-07 15:24:23.847+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	\N	\N	User	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	login	\N	\N	::1	9292b955-9472-4462-bacd-191fa751e2ac
43	2026-12-07 15:24:24.583+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_unlock	\N	\N	::1	7afd46be-cceb-455b-920c-24c33217016e
49	2026-12-07 15:25:12.306+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	0dea37e8-c11f-4805-b150-f8a8681bd93e
50	2026-12-07 15:25:21.337+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	737b4bf9-01cb-40d4-8cd2-1419319389cb
51	2026-12-07 15:26:08.922+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	eefe2ca8-06ec-4f85-a65c-a90f28dfc6d0
52	2026-12-07 15:26:40.368+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	53fe30b3-bf85-4a33-8839-ee87726499a5
53	2026-12-07 15:27:18.017+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	16a73656-1842-489d-988f-f4a3e01e36ec
56	2026-12-07 15:28:01.727+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	5eca78a3-77af-490b-8562-bab4bb3c9f07
57	2026-12-07 15:28:05.174+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	344521b8-d616-44ef-a2c5-a083cd939a0f
58	2026-12-07 15:28:08.274+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	e20a5e0b-934c-49d1-88ff-7b7aab292b12
45	2026-12-07 15:24:32.746+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	2f5eb613-4ba2-483f-93a7-ba3674bc65dc
47	2026-12-07 15:24:36.984+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	0b4af375-11ca-4fbb-b041-0eb76f0274b9
48	2026-12-07 15:24:41.366+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	c3799b87-ede7-44ff-9a72-94aa8f8b92fd
54	2026-12-07 15:27:57.972+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	f9cc9632-f86c-42bf-8a0e-aa154f4954d1
55	2026-12-07 15:28:00.535+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	f12b0197-5016-4d85-9f89-14ad134fa3b9	reschedule	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": null, "scheduledStart": "2026-12-14T15:30:00.000Z"}	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": null, "scheduledStart": "2026-12-14T16:00:00.000Z"}	::1	be224f00-21bc-4a85-8cb1-382ec88f5982
59	2026-12-07 15:28:10.354+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	cb6c33ec-40d3-4c8b-9e67-1826ed00f2b3	create	\N	{"id": "cb6c33ec-40d3-4c8b-9e67-1826ed00f2b3", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637487288", "province": "AB", "createdAt": "2026-12-07T09:58:10.349Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:58:10.349Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637487288", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	af86786f-8132-497c-b4f0-ca2cca4b3df4
60	2026-12-07 15:28:11.106+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Vehicle	e05aa828-79b7-4f99-899a-341df5b56620	create	\N	{"id": "e05aa828-79b7-4f99-899a-341df5b56620", "vin": null, "make": "Toyota", "trim": null, "year": 2022, "model": "RAV4", "notes": null, "colour": null, "createdAt": "2026-12-07T09:58:11.103Z", "deletedAt": null, "updatedAt": "2026-12-07T09:58:11.103Z", "customerId": "cb6c33ec-40d3-4c8b-9e67-1826ed00f2b3", "licensePlate": null}	::1	d448e3f8-1dc8-4978-a969-1273f67f0ef9
61	2026-12-07 15:28:13.335+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	cb6c33ec-40d3-4c8b-9e67-1826ed00f2b3	delete	{"id": "cb6c33ec-40d3-4c8b-9e67-1826ed00f2b3", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637487288", "province": "AB", "createdAt": "2026-12-07T09:58:10.349Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:58:10.349Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637487288", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	{"id": "cb6c33ec-40d3-4c8b-9e67-1826ed00f2b3", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637487288", "province": "AB", "createdAt": "2026-12-07T09:58:10.349Z", "deletedAt": "2026-12-07T09:58:13.330Z", "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:58:13.331Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637487288", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	9471e7f3-2eca-4c91-bc3a-d6e7ba484a28
62	2026-12-07 15:28:14.776+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	3990fd74-b533-4bca-9eac-86e62be68fbf
63	2026-12-07 15:28:15.908+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	66499521-af38-4727-b9d1-20a691e04ac2
64	2026-12-07 15:28:16.436+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	::1	2b7b0be2-e7fe-48b2-9831-3450c90034db
65	2026-12-07 15:28:17.444+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	013ebed1-ae28-4c6b-addc-a6a595ed1419
66	2026-12-07 15:28:18.66+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	5e0f1469-1408-4c3b-9651-8f245590dc24
67	2026-12-07 15:28:21.146+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	\N	\N	User	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	login	\N	\N	::1	0d5db0b6-937d-4414-b0fb-62a5449eab56
68	2026-12-07 15:28:21.967+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_unlock	\N	\N	::1	18376f86-d729-4c63-baf6-d3c55e5e1ffe
69	2026-12-07 15:28:22.159+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_lock	\N	\N	::1	fea920ae-36b8-4cee-9cf2-1ca7c583dc00
70	2026-12-07 15:28:23.919+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	28e26989-e986-46db-a5ae-82299bd684c3
71	2026-12-07 15:28:26.588+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	27b47456-a1ee-4d85-9bfa-ed6e0b880fcf	reschedule	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "scheduledStart": "2026-12-14T16:00:00.000Z"}	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "scheduledStart": "2026-12-14T16:00:00.000Z"}	::1	90619a31-34a4-4c40-a560-ded68872eb80
72	2026-12-07 15:28:27.762+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	7474dddf-4c52-47a2-b794-01f31b26acd0
73	2026-12-07 15:28:31.281+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	87363dba-9080-4b1f-8755-c698529cc581
74	2026-12-07 15:28:34.709+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	fd011947-d7db-4d64-b621-4d3db6e60d72
75	2026-12-07 15:28:36.374+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	182426d3-6079-44e5-a32f-6ea352884e23	create	\N	{"id": "182426d3-6079-44e5-a32f-6ea352884e23", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637513747", "province": "AB", "createdAt": "2026-12-07T09:58:36.368Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:58:36.368Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637513747", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	054be3ad-8ff8-4598-9e1f-7092e1e62a3d
76	2026-12-07 15:28:37.08+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Vehicle	5d418f7a-c56c-4115-b3f5-2163bf978c6f	create	\N	{"id": "5d418f7a-c56c-4115-b3f5-2163bf978c6f", "vin": null, "make": "Toyota", "trim": null, "year": 2022, "model": "RAV4", "notes": null, "colour": null, "createdAt": "2026-12-07T09:58:37.078Z", "deletedAt": null, "updatedAt": "2026-12-07T09:58:37.078Z", "customerId": "182426d3-6079-44e5-a32f-6ea352884e23", "licensePlate": null}	::1	4a1e11f1-1554-48cc-b51d-1d1e692f4819
84	2026-12-07 15:28:46.918+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_unlock	\N	\N	::1	0cd1b707-bd43-4449-a43f-605380b4cbe7
85	2026-12-07 15:28:47.122+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_lock	\N	\N	::1	168eb47c-17e4-48ba-8679-1d1b5efd1487
77	2026-12-07 15:28:38.862+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	182426d3-6079-44e5-a32f-6ea352884e23	delete	{"id": "182426d3-6079-44e5-a32f-6ea352884e23", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637513747", "province": "AB", "createdAt": "2026-12-07T09:58:36.368Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:58:36.368Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637513747", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	{"id": "182426d3-6079-44e5-a32f-6ea352884e23", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796637513747", "province": "AB", "createdAt": "2026-12-07T09:58:36.368Z", "deletedAt": "2026-12-07T09:58:38.858Z", "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-07T09:58:38.859Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796637513747", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	1778b901-efcb-4a69-a662-c224ca1e7ae2
78	2026-12-07 15:28:40.064+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	cfa2c0be-fd9e-49fc-995a-66c016c59593
79	2026-12-07 15:28:41.109+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	ec47698d-77af-4c69-864c-c6c8b179a419
80	2026-12-07 15:28:41.647+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	::1	506df6ec-55f2-4c68-8fe3-20cc6d31cb42
81	2026-12-07 15:28:42.677+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	5d5f1bb1-d305-41be-aa92-33ddf6799cd0
82	2026-12-07 15:28:43.949+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	319f1fc8-3a44-495e-9b7b-834811533c9f
83	2026-12-07 15:28:46.183+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	\N	\N	User	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	login	\N	\N	::1	7e3889e3-58d2-401b-9c88-cd2d308a393d
86	2026-12-07 16:29:21.178+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	e39e92a2-8204-4712-aa57-0569a409e92f
87	2026-12-08 11:41:47.223+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	d2f253c1-72bb-4e90-80a4-783637460bcc
88	2026-12-08 11:41:56.056+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	d649f207-dc7d-48a6-b098-12378b2085d5
89	2026-12-08 11:42:01.797+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	8cf20317-3889-41a7-97c0-491ad4af3b8a
90	2026-12-08 11:42:43.348+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	7cd62e28-a9c5-4784-8c46-3d5ae7c79473
91	2026-12-08 11:42:46.098+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	f12b0197-5016-4d85-9f89-14ad134fa3b9	reschedule	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": null, "scheduledStart": "2026-12-14T16:00:00.000Z"}	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": null, "scheduledStart": "2026-12-14T16:00:00.000Z"}	::1	590bb63a-a254-415e-9d48-4f4c869933f5
92	2026-12-08 11:42:47.361+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	d5a6d47e-0148-41e9-8f0f-8f1a4daa9efe
93	2026-12-08 11:42:51.104+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	d47dd905-d54d-4a9c-9972-c4e9f43a41cb
94	2026-12-08 11:42:54.207+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	c57a6d72-15d6-4427-9d8c-658bfcf949f1
95	2026-12-08 11:42:56.156+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	f71648a7-6519-46ee-8211-fab2b9859906	create	\N	{"id": "f71648a7-6519-46ee-8211-fab2b9859906", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796710373248", "province": "AB", "createdAt": "2026-12-08T06:12:56.150Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-08T06:12:56.150Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796710373248", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	501876d0-1851-455c-ad5a-2a296aeaa7b1
96	2026-12-08 11:42:59.487+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Vehicle	d0bd9405-a885-4009-a914-ebb00b1e3990	create	\N	{"id": "d0bd9405-a885-4009-a914-ebb00b1e3990", "vin": null, "make": "Toyota", "trim": null, "year": 2022, "model": "RAV4", "notes": null, "colour": null, "createdAt": "2026-12-08T06:12:59.473Z", "deletedAt": null, "updatedAt": "2026-12-08T06:12:59.473Z", "customerId": "f71648a7-6519-46ee-8211-fab2b9859906", "licensePlate": null}	::1	fd9f166c-5bba-4aea-87dc-b89c6c020b33
97	2026-12-08 11:43:01.515+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	f71648a7-6519-46ee-8211-fab2b9859906	delete	{"id": "f71648a7-6519-46ee-8211-fab2b9859906", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796710373248", "province": "AB", "createdAt": "2026-12-08T06:12:56.150Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-08T06:12:56.150Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796710373248", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	{"id": "f71648a7-6519-46ee-8211-fab2b9859906", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796710373248", "province": "AB", "createdAt": "2026-12-08T06:12:56.150Z", "deletedAt": "2026-12-08T06:13:01.510Z", "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-08T06:13:01.511Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796710373248", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	9c5db163-79a1-4587-81ec-80c140e7c1ba
98	2026-12-08 11:43:02.735+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	096cd34a-1f20-4792-b11e-3fb66b9ac0fc
99	2026-12-08 11:43:03.818+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	e44d0ea9-8c8f-49cf-b3e4-eaede9601b1f
100	2026-12-08 11:43:04.355+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	::1	279f29d1-4b5f-4bb1-a885-02be8b791c24
101	2026-12-08 11:43:06.264+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	cf2d583c-5f2a-4c63-b1b6-026f976ddb1b
102	2026-12-08 11:43:07.46+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	dc15ca79-b2c5-4a22-9513-ae845922b5d8
103	2026-12-08 11:43:09.805+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	\N	\N	User	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	login	\N	\N	::1	22e6a448-c1a7-4fa6-bc72-68b1dba5b461
161	2026-12-09 15:50:13.374+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	b90cf8c1-3d20-46a1-84b9-76a8ad007a12
104	2026-12-08 11:43:10.57+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_unlock	\N	\N	::1	4777e14d-b8ed-4b8f-a920-3182da238b03
105	2026-12-08 11:43:10.769+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_lock	\N	\N	::1	e6d691a2-b660-4497-9cce-88215992eb60
106	2026-12-08 11:48:03.856+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": "2c4ea051-0eab-4189-891e-0ce4326326bb"}	::1	7309b5a2-400d-422e-b46b-2e5c838f37eb
107	2026-12-08 11:52:10.245+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	0d32a22d-7312-4259-b6ce-3f859168e6a5
108	2026-12-08 11:52:21.275+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	b504651f-b084-412b-a63f-48401ee7bd4d
109	2026-12-08 12:55:54.437+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	3c541506-a4ce-44d5-943b-7ce858254720
110	2026-12-08 12:56:03.122+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	107e20bc-5666-466e-bb2a-024c94134b4f
111	2026-12-08 12:56:57.267+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	7ae0dfa2-b699-4151-8123-7402a022ebb2	reschedule	{"isDropOff": true, "scheduledEnd": "2026-12-11T18:30:00.000Z", "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "scheduledStart": "2026-12-11T16:30:00.000Z"}	{"isDropOff": true, "scheduledEnd": "2026-12-11T18:30:00.000Z", "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "scheduledStart": "2026-12-11T16:30:00.000Z"}	::1	841571c8-b757-4bd2-8659-82f1c83e008a
112	2026-12-08 12:58:26.062+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	::1	b21b4857-4170-40c6-90b1-86e8d47ff0cc
113	2026-12-08 13:04:28.75+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	{"activeLocationId": null}	::1	5c4874e2-ff0d-4047-a85e-e282b10b7456
114	2026-12-08 13:08:11.083+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	14491b1c-650e-4d3f-8965-a2aca9e0fcc1
115	2026-12-08 13:08:14.965+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	c08f6e74-5c30-442d-801f-7bce9598fc8d
116	2026-12-08 13:08:20.025+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	a7d749c1-1992-41b1-9b61-5dc5d33fdb9b
117	2026-12-08 13:08:21.671+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	8673be9d-e828-4b7e-80d6-ad0f2eb33fd2
118	2026-12-08 13:08:41.761+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	change_password	\N	\N	::1	eec05962-83eb-45f2-9bc4-54840902d561
119	2026-12-08 13:08:49.018+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	aa2a17ca-7125-401c-a9e2-24da23070e59
120	2026-12-08 13:09:19.272+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	4780dd07-42ed-486e-85f0-72ac18eda326
121	2026-12-09 10:50:57.943+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	a544b501-c4d1-432c-a04d-2b2e39fd7bae
122	2026-12-09 10:51:26.851+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	5895f1be-6a2c-4d74-81b1-770059e6d22f
123	2026-12-09 10:52:16.159+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	f3e5718e-f604-4e9e-a9d2-0899822c8956
124	2026-12-09 10:53:19.252+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	04dc042c-b3e1-42d3-9363-8d6f66ae5b97
125	2026-12-09 10:54:23.066+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_locked	\N	\N	::1	b2cb83eb-2d74-4c9e-800c-485e0ef49efd
126	2026-12-09 10:54:49.13+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	950a28e4-20c2-4788-8ed2-eb230eebdf26
127	2026-12-09 10:54:56.546+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	6e463487-1c15-475e-8dae-ba61f6be3e71
128	2026-12-09 11:12:42.718+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	0260c6a1-fdde-4511-b75e-6801fb8809ed
129	2026-12-09 11:12:51.282+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	706a06f1-1708-4922-9f26-d1479870c303
130	2026-12-09 11:12:54.995+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	27b47456-a1ee-4d85-9bfa-ed6e0b880fcf	reschedule	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "scheduledStart": "2026-12-14T16:00:00.000Z"}	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "scheduledStart": "2026-12-14T16:00:00.000Z"}	::1	f6bd0e16-c12d-4be3-9b39-e3695cf3fc37
131	2026-12-09 11:12:56.497+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	93d95278-5650-4d83-98a0-7b868cc1c986
132	2026-12-09 11:13:03.413+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	bdf0ea02-7b5a-43a2-8072-9121b69d091b
133	2026-12-09 11:13:07.914+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	5a262c14-7676-4a90-ae56-956b37dc197e
134	2026-12-09 11:13:09.476+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	ce8cc6dd-b073-4975-8f8b-93846b90e9d2	create	\N	{"id": "ce8cc6dd-b073-4975-8f8b-93846b90e9d2", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796794986901", "province": "AB", "createdAt": "2026-12-09T05:43:09.468Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-09T05:43:09.468Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796794986901", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	928196b9-2ae7-41eb-a7b9-bb9b74ae1c7c
135	2026-12-09 11:13:12.327+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Vehicle	7d4b919f-1494-4c2a-b546-1d9fd2ff976c	create	\N	{"id": "7d4b919f-1494-4c2a-b546-1d9fd2ff976c", "vin": null, "make": "Toyota", "trim": null, "year": 2022, "model": "RAV4", "notes": null, "colour": null, "createdAt": "2026-12-09T05:43:12.312Z", "deletedAt": null, "updatedAt": "2026-12-09T05:43:12.312Z", "customerId": "ce8cc6dd-b073-4975-8f8b-93846b90e9d2", "licensePlate": null}	::1	65b60e7a-cfcd-456e-a358-0669d289dadb
141	2026-12-09 11:13:20.844+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_lock	\N	\N	::1	35a25f98-e586-4851-970f-ba9bed0c9608
142	2026-12-09 11:14:33.082+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	4e02c846-5d3f-40e2-8858-f9dbd5f7fffb
143	2026-12-09 11:14:47.985+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	fc3802f2-ca49-4316-86b9-b9d7e58b58c7
158	2026-12-09 15:50:00.907+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	fc5f65fa-7ea6-4355-aa58-3e0f2ff49476	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	a1fa8125-8af9-472c-a561-51ba64148bd7
159	2026-12-09 15:50:08.662+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	eb3ab68d-5ede-4bb1-a5e8-2bcafa57151c
136	2026-12-09 11:13:14.21+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	ce8cc6dd-b073-4975-8f8b-93846b90e9d2	delete	{"id": "ce8cc6dd-b073-4975-8f8b-93846b90e9d2", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796794986901", "province": "AB", "createdAt": "2026-12-09T05:43:09.468Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-09T05:43:09.468Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796794986901", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	{"id": "ce8cc6dd-b073-4975-8f8b-93846b90e9d2", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796794986901", "province": "AB", "createdAt": "2026-12-09T05:43:09.468Z", "deletedAt": "2026-12-09T05:43:14.206Z", "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-09T05:43:14.207Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796794986901", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	6adac35e-c0b9-4954-bec2-f641874bb7dd
137	2026-12-09 11:13:15.481+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	d2e5812c-ba26-4a05-ad2d-082ef4bc5aaf
138	2026-12-09 11:13:16.576+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	d40a8248-8fe9-4f7c-b357-9a932f72e01a
139	2026-12-09 11:13:19.573+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	\N	\N	User	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	login	\N	\N	::1	d824d9fc-cc2c-4743-8f7b-4b8a38f9327d
140	2026-12-09 11:13:20.67+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_unlock	\N	\N	::1	c033edc0-1681-4220-9ef6-c0b155982a41
144	2026-12-09 15:49:12.75+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	dca7a6a8-02e5-410e-90a5-7a947964a5dc
145	2026-12-09 15:49:23.825+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	44fc44b3-beed-46a9-9bba-f57dccf56335
146	2026-12-09 15:49:26.924+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	762cb52e-3a05-41c1-8d46-9dbab7b3d689	create	\N	{"id": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "lines": [{"code": "GD-BG-3001", "quantity": "2", "description": "Back glass - pickup, sliding, heated", "lineTotalCents": 83790, "unitPriceCents": 39900}], "number": 101, "status": "QUOTE", "poNumber": "PO-E2E-1", "taxCents": 3990, "createdAt": "2026-12-09T10:19:26.866Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-09T10:19:26.866Z", "vehicleId": null, "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 83790, "cancelledAt": null, "completedAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": null, "customerNotes": null, "subtotalCents": 79800, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": null, "customerGstNumber": "856817749 RT0001"}	::1	e28c5409-8192-45be-af5d-57b62b1b9013
147	2026-12-09 15:49:45.833+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	a7b76f2d-959b-4fa3-834d-7bef35c5e3ff
148	2026-12-09 15:49:48.576+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	e940f748-a957-4aed-af7b-52f84fa1a898
149	2026-12-09 15:49:50.914+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	f8b7fb38-d02e-4597-a30f-6b9b84b0ed7e	create	\N	{"id": "f8b7fb38-d02e-4597-a30f-6b9b84b0ed7e", "lines": [{"code": "WS-STD", "quantity": "2", "description": "Windshield replacement - standard", "lineTotalCents": 69437, "unitPriceCents": 33065}], "number": 102, "status": "QUOTE", "poNumber": "PO-E2E-1", "taxCents": 3307, "createdAt": "2026-12-09T10:19:50.906Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-09T10:19:50.906Z", "vehicleId": null, "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 69437, "cancelledAt": null, "completedAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": null, "customerNotes": null, "subtotalCents": 66130, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": null, "customerGstNumber": "856817749 RT0001"}	::1	51c1e290-60b4-498c-8426-3370d628f225
150	2026-12-09 15:49:51.337+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	f8b7fb38-d02e-4597-a30f-6b9b84b0ed7e	status	{"status": "QUOTE"}	{"reason": null, "status": "IN_PROGRESS"}	::1	9da470cb-edee-41a7-908a-1c907c37a529
151	2026-12-09 15:49:51.553+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobNote	b3c02967-ae4f-41a1-9447-ea17a34c38cb	create	\N	{"id": "b3c02967-ae4f-41a1-9447-ea17a34c38cb", "body": "Old glass cracked on removal", "jobId": "f8b7fb38-d02e-4597-a30f-6b9b84b0ed7e", "authorId": "560149fc-7114-4c5c-80ae-c686b0891c84", "createdAt": "2026-12-09T10:19:51.549Z", "deletedAt": null}	::1	a063cebb-3857-417f-b006-87188a441f4b
152	2026-12-09 15:49:51.693+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	f8b7fb38-d02e-4597-a30f-6b9b84b0ed7e	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	b758401e-ed45-4054-ae31-f97309723925
153	2026-12-09 15:49:55.292+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	46993d40-b239-4e18-b426-f1a5b00716cb
154	2026-12-09 15:49:58.026+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	054f43fc-52af-4f9d-adb1-d25138b70c8c
155	2026-12-09 15:50:00.212+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	fc5f65fa-7ea6-4355-aa58-3e0f2ff49476	create	\N	{"id": "fc5f65fa-7ea6-4355-aa58-3e0f2ff49476", "lines": [{"code": "WS-STD", "quantity": "2", "description": "Windshield replacement - standard", "lineTotalCents": 69437, "unitPriceCents": 33065}], "number": 103, "status": "QUOTE", "poNumber": "PO-E2E-1", "taxCents": 3307, "createdAt": "2026-12-09T10:20:00.205Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-09T10:20:00.205Z", "vehicleId": null, "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 69437, "cancelledAt": null, "completedAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": null, "customerNotes": null, "subtotalCents": 66130, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": null, "customerGstNumber": "856817749 RT0001"}	::1	4474a016-38ac-4156-96d1-5c30d00cd126
156	2026-12-09 15:50:00.69+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	fc5f65fa-7ea6-4355-aa58-3e0f2ff49476	status	{"status": "QUOTE"}	{"reason": null, "status": "IN_PROGRESS"}	::1	ec0ee194-34ff-4d2e-88c0-17376ebf5214
157	2026-12-09 15:50:00.811+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobNote	67c534f1-f1ee-44d8-878f-dcb5c9377f9a	create	\N	{"id": "67c534f1-f1ee-44d8-878f-dcb5c9377f9a", "body": "Old glass cracked on removal", "jobId": "fc5f65fa-7ea6-4355-aa58-3e0f2ff49476", "authorId": "560149fc-7114-4c5c-80ae-c686b0891c84", "createdAt": "2026-12-09T10:20:00.810Z", "deletedAt": null}	::1	8be3f0a0-e982-418b-9046-36b789aa7564
160	2026-12-09 15:50:12.081+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	f12b0197-5016-4d85-9f89-14ad134fa3b9	reschedule	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": null, "scheduledStart": "2026-12-14T16:00:00.000Z"}	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": null, "scheduledStart": "2026-12-14T16:00:00.000Z"}	::1	16fe0bab-b188-42f1-92ee-ed3ccc44b366
162	2026-12-09 15:50:17.708+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	8889367b-9b02-4306-812a-b3d80351804f
163	2026-12-09 15:50:19.17+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	cc020777-5e77-4df2-a704-febd480f028d	create	\N	{"id": "cc020777-5e77-4df2-a704-febd480f028d", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796811616761", "province": "AB", "createdAt": "2026-12-09T10:20:19.166Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-09T10:20:19.166Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796811616761", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	9ea0357a-db3a-4670-8bd5-02c2d29180d9
168	2026-12-09 15:50:29.715+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	5f4094fe-b436-40dd-917b-3edee1055393	create	\N	{"id": "5f4094fe-b436-40dd-917b-3edee1055393", "lines": [{"code": "WS-STD", "quantity": "2", "description": "Windshield replacement - standard", "lineTotalCents": 69437, "unitPriceCents": 33065}], "number": 104, "status": "QUOTE", "poNumber": "PO-E2E-1", "taxCents": 3307, "createdAt": "2026-12-09T10:20:29.707Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-09T10:20:29.707Z", "vehicleId": null, "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 69437, "cancelledAt": null, "completedAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": null, "customerNotes": null, "subtotalCents": 66130, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": null, "customerGstNumber": "856817749 RT0001"}	::1	e4fa6010-4caa-4725-b540-1bf9d58bbca1
164	2026-12-09 15:50:21.4+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Vehicle	07d17817-f2c5-4364-83e1-2d6cef5bcd3f	create	\N	{"id": "07d17817-f2c5-4364-83e1-2d6cef5bcd3f", "vin": null, "make": "Toyota", "trim": null, "year": 2022, "model": "RAV4", "notes": null, "colour": null, "createdAt": "2026-12-09T10:20:21.391Z", "deletedAt": null, "updatedAt": "2026-12-09T10:20:21.391Z", "customerId": "cc020777-5e77-4df2-a704-febd480f028d", "licensePlate": null}	::1	6250bd17-338c-4b6a-a9c2-a2aaf753e486
176	2026-12-09 15:51:08.517+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_lock	\N	\N	::1	f887823e-a033-48fb-8ea5-e8384db42de8
177	2026-12-09 15:51:16.235+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	0f781372-8b14-416d-9fbc-8e6d01ad3902
178	2026-12-09 15:51:19.331+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	5f60a0f6-af5d-48fb-9266-2885ea91cbe2
180	2026-12-09 15:51:24.638+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	6f77598e-cbae-479a-9b9c-f678cfe4f8b3	status	{"status": "QUOTE"}	{"reason": null, "status": "IN_PROGRESS"}	::1	30617ead-f714-42c8-8233-402f1397aee1
181	2026-12-09 15:51:24.774+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobNote	8faf9180-5a66-4c55-83ff-f886c9be00d5	create	\N	{"id": "8faf9180-5a66-4c55-83ff-f886c9be00d5", "body": "Old glass cracked on removal", "jobId": "6f77598e-cbae-479a-9b9c-f678cfe4f8b3", "authorId": "560149fc-7114-4c5c-80ae-c686b0891c84", "createdAt": "2026-12-09T10:21:24.772Z", "deletedAt": null}	::1	94af491b-6607-4752-a32e-cbaadaed07a9
182	2026-12-09 15:51:24.858+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	6f77598e-cbae-479a-9b9c-f678cfe4f8b3	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	245385a4-0079-4b23-8da1-ef3b313e8e44
165	2026-12-09 15:50:23.147+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Customer	cc020777-5e77-4df2-a704-febd480f028d	delete	{"id": "cc020777-5e77-4df2-a704-febd480f028d", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796811616761", "province": "AB", "createdAt": "2026-12-09T10:20:19.166Z", "deletedAt": null, "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-09T10:20:19.166Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796811616761", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	{"id": "cc020777-5e77-4df2-a704-febd480f028d", "city": null, "type": "RETAIL", "email": null, "notes": null, "phone": "780-555-0188", "altPhone": null, "lastName": "Testcase1796811616761", "province": "AB", "createdAt": "2026-12-09T10:20:19.166Z", "deletedAt": "2026-12-09T10:20:23.143Z", "firstName": "Erin", "gstNumber": null, "legacyRef": null, "taxExempt": false, "updatedAt": "2026-12-09T10:20:23.145Z", "poRequired": false, "postalCode": null, "companyName": null, "displayName": "Erin Testcase1796811616761", "priceTierId": null, "addressLine1": null, "addressLine2": null, "taxExemptReason": null, "paymentTermsDays": null}	::1	80ed662b-42bf-4b66-8be6-60164db786f1
166	2026-12-09 15:50:24.307+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	43a0fa58-bdd0-4b26-aaab-3c3400554925
167	2026-12-09 15:50:27.478+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	1f9dd84f-02ae-49db-b0b1-947db452a5ef
169	2026-12-09 15:50:30.209+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	5f4094fe-b436-40dd-917b-3edee1055393	status	{"status": "QUOTE"}	{"reason": null, "status": "IN_PROGRESS"}	::1	a277bfd3-625a-4c26-ba3c-ad14c7c1ecc2
170	2026-12-09 15:50:30.4+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobNote	43337d42-fad8-466c-99cf-3e360a74a26b	create	\N	{"id": "43337d42-fad8-466c-99cf-3e360a74a26b", "body": "Old glass cracked on removal", "jobId": "5f4094fe-b436-40dd-917b-3edee1055393", "authorId": "560149fc-7114-4c5c-80ae-c686b0891c84", "createdAt": "2026-12-09T10:20:30.398Z", "deletedAt": null}	::1	8d256665-b9bb-4b97-a8d2-acd145eee755
171	2026-12-09 15:50:30.535+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	5f4094fe-b436-40dd-917b-3edee1055393	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	ba833ff7-0f74-415d-9614-5118835a8bb2
172	2026-12-09 15:51:03.664+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	21326244-3563-46f1-9a1e-9e9d45398a6a
173	2026-12-09 15:51:04.741+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	969f99dc-6266-4749-a8b3-df2d92113e74
174	2026-12-09 15:51:07.724+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	\N	\N	User	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	login	\N	\N	::1	28019cfe-8171-4608-add2-4676aa7cc23f
175	2026-12-09 15:51:08.361+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_unlock	\N	\N	::1	e6334b41-4fa4-449a-9924-89175c4fadf0
179	2026-12-09 15:51:22.19+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	6f77598e-cbae-479a-9b9c-f678cfe4f8b3	create	\N	{"id": "6f77598e-cbae-479a-9b9c-f678cfe4f8b3", "lines": [{"code": "WS-STD", "quantity": "2", "description": "Windshield replacement - standard", "lineTotalCents": 69437, "unitPriceCents": 33065}], "number": 105, "status": "QUOTE", "poNumber": "PO-E2E-1", "taxCents": 3307, "createdAt": "2026-12-09T10:21:22.179Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-09T10:21:22.179Z", "vehicleId": null, "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 69437, "cancelledAt": null, "completedAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": null, "customerNotes": null, "subtotalCents": 66130, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": null, "customerGstNumber": "856817749 RT0001"}	::1	773f2838-0c3e-48ff-b25b-28572f378e21
183	2026-12-09 18:30:28.408+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	18d3b73f-a7cd-4db6-9f74-603bcc1e9f14
184	2026-12-09 18:30:54.856+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	a8107228-3a14-4c54-ae45-8bd99cb37e75
216	2026-12-10 15:51:28.957+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	547d0ecb-4009-49a8-ad4e-db2d138a0929
217	2026-12-10 15:51:30.63+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	2da3c253-4a58-4201-8ec1-ee698abb8fcc	create	\N	{"id": "2da3c253-4a58-4201-8ec1-ee698abb8fcc", "lines": [{"code": null, "quantity": "1", "description": "Rock chip repair (e2e)", "lineTotalCents": 6195, "unitPriceCents": 5900}], "number": 106, "status": "SCHEDULED", "poNumber": "PO-TODAY-1796898090526", "taxCents": 295, "createdAt": "2026-12-10T10:21:30.567Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-10T10:21:30.567Z", "vehicleId": null, "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 6195, "cancelledAt": null, "completedAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": "2026-12-10T11:26:30.526Z", "customerNotes": null, "subtotalCents": 5900, "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "quoteExpiresAt": null, "scheduledStart": "2026-12-10T10:26:30.526Z", "customerGstNumber": "856817749 RT0001"}	::1	5dea4dd7-60b7-43eb-b7f8-76f1146b0d0f
218	2026-12-10 15:51:32.027+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	\N	\N	User	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	login	\N	\N	::1	ad73a5db-026e-400c-b2e9-915a96dbc06b
219	2026-12-10 15:51:32.733+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_unlock	\N	\N	::1	844a705c-fc06-41c0-9721-4d413787c5df
220	2026-12-10 15:51:34.99+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	2da3c253-4a58-4201-8ec1-ee698abb8fcc	status	{"status": "SCHEDULED"}	{"reason": null, "status": "IN_PROGRESS"}	::1	4ad5e4e7-a330-4f21-98fc-df65ff263555
221	2026-12-10 15:51:35.102+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	2da3c253-4a58-4201-8ec1-ee698abb8fcc	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	cfb6afa5-42e7-485a-8686-1932f393fe56
222	2026-12-10 15:51:42.741+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	c0ac94c9-70d9-4817-ad2a-2b5d5d9bbd5b
223	2026-12-10 15:51:43.49+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	aed23fd1-03fb-4a4f-b655-1def72e67a7a	create	\N	{"id": "aed23fd1-03fb-4a4f-b655-1def72e67a7a", "lines": [{"code": null, "quantity": "1", "description": "Rock chip repair (e2e)", "lineTotalCents": 6195, "unitPriceCents": 5900}], "number": 107, "status": "SCHEDULED", "poNumber": "PO-TODAY-1796898103469", "taxCents": 295, "createdAt": "2026-12-10T10:21:43.484Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-10T10:21:43.484Z", "vehicleId": null, "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 6195, "cancelledAt": null, "completedAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": "2026-12-10T11:26:43.469Z", "customerNotes": null, "subtotalCents": 5900, "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "quoteExpiresAt": null, "scheduledStart": "2026-12-10T10:26:43.469Z", "customerGstNumber": "856817749 RT0001"}	::1	86394efb-2b98-4c88-9ebc-df867f04fa1a
224	2026-12-10 15:51:44.809+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	\N	\N	User	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	login	\N	\N	::1	fb3906da-2c07-4aed-85ed-e2083557892a
225	2026-12-10 15:51:45.464+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_unlock	\N	\N	::1	b2ef2edc-2ea2-4a35-9282-8a56a134211f
226	2026-12-10 15:51:46.461+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	aed23fd1-03fb-4a4f-b655-1def72e67a7a	status	{"status": "SCHEDULED"}	{"reason": null, "status": "IN_PROGRESS"}	::1	057c2ec7-06ba-4cd6-a719-97eb3950530f
227	2026-12-10 15:51:46.627+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	aed23fd1-03fb-4a4f-b655-1def72e67a7a	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	87ddd861-2b2a-4b48-9e63-cdaf382f3d28
228	2026-12-10 15:51:56.69+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	6b6102bd-c64b-4aac-bcb9-da85cd91b6bd
229	2026-12-10 16:03:41.454+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	1cafb3c3-2025-4b6d-a82a-1f901762ab77
230	2026-12-10 16:03:47.637+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobPhoto	842d9ca7-30f6-4304-966d-dde560b1b7b1	create	\N	{"id": "842d9ca7-30f6-4304-966d-dde560b1b7b1", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:33:47.634Z", "deletedAt": null, "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/7280488c-c921-4b6f-8f09-948d6d806ae7.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	f44bcd75-1d9d-4726-b704-4dfc105a8920
439	2026-12-17 11:23:23.064+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockCount	c24834a0-c0a6-47e0-b136-feedaca36a50	create	\N	{"id": "c24834a0-c0a6-47e0-b136-feedaca36a50", "note": "E2E count", "parts": 12, "number": 2, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:53:23.060Z", "updatedAt": "2026-12-17T05:53:23.060Z", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "postedById": null, "cancelledAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "cancelledById": null}	::1	d343e1d8-cba2-4b4c-893a-a980975b1559
440	2026-12-17 11:23:25.459+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	a72d12c9-b2a0-4341-99cf-088f06744213	count	[{"itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "counted": null}]	[{"itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "counted": 37}]	::1	0d27d5ee-3a63-446b-91af-33a172f30b38
231	2026-12-10 16:03:47.853+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobPhoto	842d9ca7-30f6-4304-966d-dde560b1b7b1	delete	{"id": "842d9ca7-30f6-4304-966d-dde560b1b7b1", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:33:47.634Z", "deletedAt": null, "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/7280488c-c921-4b6f-8f09-948d6d806ae7.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	{"id": "842d9ca7-30f6-4304-966d-dde560b1b7b1", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:33:47.634Z", "deletedAt": "2026-12-10T10:33:47.849Z", "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/7280488c-c921-4b6f-8f09-948d6d806ae7.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	3a118499-4073-4169-8b77-bc1ea554616d
232	2026-12-10 16:07:37.486+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	29ef59b6-0cc4-4708-87eb-1f35973c08fb
233	2026-12-10 16:07:37.498+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	08a0e86e-89bb-49a8-93eb-d1f9a9c977b7
234	2026-12-10 16:07:53.582+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	19f44d87-55f1-474d-9867-f844b8009737
235	2026-12-10 16:07:59.694+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobPhoto	98daf4d1-b3c9-4592-bd4f-598e0fe95d5c	create	\N	{"id": "98daf4d1-b3c9-4592-bd4f-598e0fe95d5c", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:37:59.692Z", "deletedAt": null, "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/adb88a80-abfd-488a-9c0e-b3fb0bd7d2dc.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	a0ccbf73-de7b-4891-a106-1d051826253b
236	2026-12-10 16:07:59.9+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobPhoto	98daf4d1-b3c9-4592-bd4f-598e0fe95d5c	delete	{"id": "98daf4d1-b3c9-4592-bd4f-598e0fe95d5c", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:37:59.692Z", "deletedAt": null, "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/adb88a80-abfd-488a-9c0e-b3fb0bd7d2dc.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	{"id": "98daf4d1-b3c9-4592-bd4f-598e0fe95d5c", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:37:59.692Z", "deletedAt": "2026-12-10T10:37:59.896Z", "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/adb88a80-abfd-488a-9c0e-b3fb0bd7d2dc.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	41e77c7e-efc3-41ee-b333-c95fa1918707
237	2026-12-10 16:08:06.956+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	08b80aa3-adfc-425d-a9d4-d6e2492a7438
238	2026-12-10 16:08:07.001+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	b3e3dde7-1553-4afd-833f-7c29268ba82d
239	2026-12-10 16:08:09.56+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobPhoto	ae3dd258-4e30-4784-9f0e-d5b9a2ccf791	create	\N	{"id": "ae3dd258-4e30-4784-9f0e-d5b9a2ccf791", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:38:09.556Z", "deletedAt": null, "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/7422a254-f764-49fb-baac-265f0a38f999.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	795bac34-fc69-4b91-8b24-c39ffff6a125
240	2026-12-10 16:08:09.638+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobPhoto	e84f3311-36ae-489c-a85e-b40a13dd3c09	create	\N	{"id": "e84f3311-36ae-489c-a85e-b40a13dd3c09", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:38:09.634Z", "deletedAt": null, "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/8f0517de-30d1-49d4-8da2-10fc8eab78ad.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	6236bf9b-a515-4521-8e5c-09a67cb26e3c
241	2026-12-10 16:08:09.838+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobPhoto	ae3dd258-4e30-4784-9f0e-d5b9a2ccf791	delete	{"id": "ae3dd258-4e30-4784-9f0e-d5b9a2ccf791", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:38:09.556Z", "deletedAt": null, "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/7422a254-f764-49fb-baac-265f0a38f999.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	{"id": "ae3dd258-4e30-4784-9f0e-d5b9a2ccf791", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:38:09.556Z", "deletedAt": "2026-12-10T10:38:09.835Z", "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/7422a254-f764-49fb-baac-265f0a38f999.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	75ce514b-e504-4cd4-a5af-cb997200d1b7
242	2026-12-10 16:08:29.573+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	0c27d515-7781-420a-b1d8-468cbca6c1b8
243	2026-12-10 16:08:29.604+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	90722723-5a25-455c-8dc9-3beb531e23b3
244	2026-12-10 16:09:13.058+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	4430671e-d3bb-447d-9f87-1161aa4fcb41
245	2026-12-10 16:09:14.818+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobPhoto	0b46cc00-959f-4042-b8d5-0391f3a9150c	create	\N	{"id": "0b46cc00-959f-4042-b8d5-0391f3a9150c", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e desktop 1796899152051)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:39:14.817Z", "deletedAt": null, "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/a1c79d2e-e3ea-4c3c-ba24-53484f42692c.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	f01cc567-9afe-4570-bc25-5cc42db9918b
288	2026-12-14 15:21:59.51+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	aed23fd1-03fb-4a4f-b655-1def72e67a7a	status	{"status": "INVOICED"}	{"reason": "Invoice #60 voided: Test invoice (e2e)", "status": "COMPLETED"}	::1	0c1a6345-42b9-4600-8b57-3d187643f710
441	2026-12-17 11:23:25.571+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockCount	c24834a0-c0a6-47e0-b136-feedaca36a50	count	[{"itemId": "47c0c63f-379a-458a-9324-0795de6b5eda", "counted": null}]	[{"itemId": "47c0c63f-379a-458a-9324-0795de6b5eda", "counted": 29}]	::1	7370475a-0a5a-46fe-ba88-2a582285f6ce
442	2026-12-17 11:23:27.945+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	a72d12c9-b2a0-4341-99cf-088f06744213	post	{"status": "OPEN"}	{"status": "POSTED", "changes": [{"itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "counted": 37, "expected": 36, "difference": 1, "valueCents": 660}], "counted": 1}	::1	5587b675-8edf-4b79-b65d-84152cff17d0
246	2026-12-10 16:09:15.011+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobPhoto	0b46cc00-959f-4042-b8d5-0391f3a9150c	delete	{"id": "0b46cc00-959f-4042-b8d5-0391f3a9150c", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e desktop 1796899152051)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:39:14.817Z", "deletedAt": null, "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/a1c79d2e-e3ea-4c3c-ba24-53484f42692c.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	{"id": "0b46cc00-959f-4042-b8d5-0391f3a9150c", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e desktop 1796899152051)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:39:14.817Z", "deletedAt": "2026-12-10T10:39:15.006Z", "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/a1c79d2e-e3ea-4c3c-ba24-53484f42692c.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	fce79eb0-bb03-40ac-9e51-eb0a5c74eb62
247	2026-12-10 16:09:16.733+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	6a902c28-d64b-4cb8-b875-bdb38c2e4cc2
248	2026-12-10 16:09:18.289+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobPhoto	050722d6-70e2-4682-8d21-5273b173bb53	create	\N	{"id": "050722d6-70e2-4682-8d21-5273b173bb53", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e ipad 1796899155754)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:39:18.287Z", "deletedAt": null, "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/4de53377-942a-49c2-af57-857d479a30be.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	d926b4e0-cbc4-4562-b645-10d591903048
249	2026-12-10 16:09:18.481+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobPhoto	050722d6-70e2-4682-8d21-5273b173bb53	delete	{"id": "050722d6-70e2-4682-8d21-5273b173bb53", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e ipad 1796899155754)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:39:18.287Z", "deletedAt": null, "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/4de53377-942a-49c2-af57-857d479a30be.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	{"id": "050722d6-70e2-4682-8d21-5273b173bb53", "jobId": "762cb52e-3a05-41c1-8d46-9dbab7b3d689", "caption": "Chip before repair (e2e ipad 1796899155754)", "fileName": "e2e.png", "mimeType": "image/png", "createdAt": "2026-12-10T10:39:18.287Z", "deletedAt": "2026-12-10T10:39:18.477Z", "sizeBytes": 70, "storageKey": "jobs/762cb52e-3a05-41c1-8d46-9dbab7b3d689/4de53377-942a-49c2-af57-857d479a30be.png", "uploadedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	f13bfc19-1af7-4184-be8e-a1e968636b8f
250	2026-12-10 16:31:48.852+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobPhoto	f976f0e0-1db7-4a62-9bd9-f3c50194a1f7	create	\N	{"id": "f976f0e0-1db7-4a62-9bd9-f3c50194a1f7", "jobId": "861bef3f-6c54-4cec-9e4a-8e562964ba37", "caption": null, "fileName": "71ce19b0-b7da-43df-99d3-0dcfa934ee85.png", "mimeType": "image/png", "createdAt": "2026-12-10T11:01:48.846Z", "deletedAt": null, "sizeBytes": 2604294, "storageKey": "jobs/861bef3f-6c54-4cec-9e4a-8e562964ba37/8a81382d-8dad-4f5d-a502-07646d82c509.png", "uploadedById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	6ebb8213-93e9-4935-95b8-5e511c1f7c4d
251	2026-12-10 16:31:53.527+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobPhoto	2313f5a0-198c-47e2-b42a-8f595f3d6a9e	create	\N	{"id": "2313f5a0-198c-47e2-b42a-8f595f3d6a9e", "jobId": "861bef3f-6c54-4cec-9e4a-8e562964ba37", "caption": null, "fileName": "fc4b4902-0eaf-4afd-9114-7ce895759218.jpg", "mimeType": "image/jpeg", "createdAt": "2026-12-10T11:01:53.526Z", "deletedAt": null, "sizeBytes": 50749, "storageKey": "jobs/861bef3f-6c54-4cec-9e4a-8e562964ba37/9d7dfa1d-f2be-49f9-a0be-36decb67d3b5.jpg", "uploadedById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	0ccc90d3-ef43-4c74-9711-09a1655903ad
252	2026-12-10 19:00:49.266+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	8277c1bf-d6d4-4e8e-8b20-80c350672d41
253	2026-12-10 19:00:54.637+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	5044d431-1e94-4223-844d-04513cab873a
254	2026-12-11 15:07:32.628+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	72565e34-188f-446b-945f-5356516a1fb9
255	2026-12-11 15:07:44.712+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	927e534a-ea44-4373-93d0-2911c5aa4879
256	2026-12-11 15:08:01.979+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	f712d16c-2a28-49ee-b97f-c3f40dda7e90
257	2026-12-11 15:08:11.324+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	f36d3eee-b8dd-4e30-a8e7-f86030362c96
258	2026-12-11 15:08:28.161+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	f2566a95-a176-47fc-bc48-a59da36a9b09
259	2026-12-11 15:08:30.769+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	27b47456-a1ee-4d85-9bfa-ed6e0b880fcf	reschedule	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "scheduledStart": "2026-12-14T16:00:00.000Z"}	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "scheduledStart": "2026-12-14T16:00:00.000Z"}	::1	1eeea0dd-5f39-4bd9-91ce-677b77e95621
260	2026-12-11 15:08:31.995+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	a5359641-78d6-4d4c-b38d-0c53ae12e21e
261	2026-12-11 15:08:38.799+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	c9118ae7-2fd4-42d0-8c28-e732a59f8f59
262	2026-12-11 15:08:42.83+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	f19a15a6-b313-445f-8544-7ece2a63d37e
263	2026-12-11 15:08:45.316+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	27b47456-a1ee-4d85-9bfa-ed6e0b880fcf	reschedule	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "scheduledStart": "2026-12-14T16:00:00.000Z"}	{"isDropOff": false, "scheduledEnd": "2026-12-14T17:30:00.000Z", "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "scheduledStart": "2026-12-14T16:00:00.000Z"}	::1	c56516a5-b04e-4bb1-a675-3c8a6e14bce2
264	2026-12-11 15:08:46.479+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	ed4859cd-ff6f-4dec-8a03-8c4fec099164
265	2026-12-11 15:08:53.177+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	0bb41903-cf24-4823-bb60-d40ca9fa5b78
266	2026-12-11 15:16:08.723+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	a96a53a6-4261-443d-b675-f42ad6f22d92
267	2026-12-11 15:16:39.335+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	cb6fd197-1238-483e-9a66-9dc618ea18fa
268	2026-12-11 15:16:48.463+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	8a92d2cb-41e6-476e-a0a6-a85d7ba86b0b
269	2026-12-11 15:17:19.013+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	1f5611db-f753-40b8-8539-69fcc073ffbb
270	2026-12-11 15:18:01.301+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	20b7b961-ec5e-4229-b2d0-a9dc5d14938c
289	2026-12-14 15:22:01.594+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	ae96cfce-2451-4f8a-8b4d-da8ede77f66f
290	2026-12-14 15:22:05.443+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	92c0550a-51d3-4091-a6e1-28b3f4736dc1
291	2026-12-14 15:22:08.105+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	f3a3e7de-1394-4b2d-af99-91e96e63e79c	create	\N	{"id": "f3a3e7de-1394-4b2d-af99-91e96e63e79c", "notes": null, "method": "E_TRANSFER", "voidedAt": null, "createdAt": "2026-12-14T09:52:08.094Z", "reference": "E2E-PAY", "updatedAt": "2026-12-14T09:52:08.094Z", "customerId": "37f9c1c2-ec51-4d2f-82ac-4216113f7260", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "receivedAt": "2026-12-14T09:52:08.093Z", "voidReason": null, "voidedById": null, "allocations": [{"invoiceId": "2932c140-2905-4b0c-949e-ad987eff3a96", "amountCents": 73249}], "amountCents": 73249, "recordedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	670c250c-717d-427c-9b30-3eaf9ec62671
297	2026-12-14 15:22:09.628+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	10329cb0-be0d-4393-beca-1d47e2051157
271	2026-12-11 15:18:06.831+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	43f24350-3fc3-4823-8dce-721d972624d4	create	\N	{"id": "43f24350-3fc3-4823-8dce-721d972624d4", "vin": null, "jobId": "aed23fd1-03fb-4a4f-b655-1def72e67a7a", "notes": null, "number": 58, "status": "ISSUED", "dueDate": "2027-01-10T00:00:00.000Z", "poNumber": "PO-TODAY-1796898103469", "taxCents": 295, "voidedAt": null, "createdAt": "2026-12-11T09:48:06.774Z", "issueDate": "2026-12-11T00:00:00.000Z", "updatedAt": "2026-12-11T09:48:06.774Z", "billToName": "Aspen Valley Motors", "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 6195, "voidReason": null, "voidedById": null, "billToEmail": "ap@aspenvalleymotors.example.com", "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "billToAddress": "888 Hagenes Burgs\\nEdmonton, AB  T2Z 8D4", "subtotalCents": 5900, "disclaimerText": "Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.", "amountPaidCents": 0, "businessGstNumber": "123456789 RT0001", "customerGstNumber": "856817749 RT0001", "vehicleDescription": null}	::1	fc291407-94cf-4ec7-b0c3-7adf5f0491b9
272	2026-12-11 15:18:06.838+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	aed23fd1-03fb-4a4f-b655-1def72e67a7a	status	{"status": "COMPLETED"}	{"reason": "Invoice #58", "status": "INVOICED"}	::1	fc291407-94cf-4ec7-b0c3-7adf5f0491b9
273	2026-12-11 15:18:08.833+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	43f24350-3fc3-4823-8dce-721d972624d4	void	{"status": "ISSUED"}	{"status": "VOID", "voidReason": "Test invoice (e2e)"}	::1	fffc9e61-a098-4dc4-a2d6-c6c4f06e9b16
274	2026-12-11 15:18:08.839+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	aed23fd1-03fb-4a4f-b655-1def72e67a7a	status	{"status": "INVOICED"}	{"reason": "Invoice #58 voided: Test invoice (e2e)", "status": "COMPLETED"}	::1	fffc9e61-a098-4dc4-a2d6-c6c4f06e9b16
275	2026-12-11 15:18:10.894+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	a9c018b3-ae3f-484b-be21-6cc1815d74da
276	2026-12-11 15:18:15.186+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	49a8d8e8-7024-4003-a59c-25876b8405d4
277	2026-12-11 15:18:17.092+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	8550970f-4dd1-485a-8cd4-44db437bc1c4	create	\N	{"id": "8550970f-4dd1-485a-8cd4-44db437bc1c4", "vin": null, "jobId": "aed23fd1-03fb-4a4f-b655-1def72e67a7a", "notes": null, "number": 59, "status": "ISSUED", "dueDate": "2027-01-10T00:00:00.000Z", "poNumber": "PO-TODAY-1796898103469", "taxCents": 295, "voidedAt": null, "createdAt": "2026-12-11T09:48:17.080Z", "issueDate": "2026-12-11T00:00:00.000Z", "updatedAt": "2026-12-11T09:48:17.080Z", "billToName": "Aspen Valley Motors", "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 6195, "voidReason": null, "voidedById": null, "billToEmail": "ap@aspenvalleymotors.example.com", "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "billToAddress": "888 Hagenes Burgs\\nEdmonton, AB  T2Z 8D4", "subtotalCents": 5900, "disclaimerText": "Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.", "amountPaidCents": 0, "businessGstNumber": "123456789 RT0001", "customerGstNumber": "856817749 RT0001", "vehicleDescription": null}	::1	141bbdff-27f9-4949-bc58-08558f82e8e8
278	2026-12-11 15:18:17.096+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	aed23fd1-03fb-4a4f-b655-1def72e67a7a	status	{"status": "COMPLETED"}	{"reason": "Invoice #59", "status": "INVOICED"}	::1	141bbdff-27f9-4949-bc58-08558f82e8e8
279	2026-12-11 15:18:18.244+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	8550970f-4dd1-485a-8cd4-44db437bc1c4	void	{"status": "ISSUED"}	{"status": "VOID", "voidReason": "Test invoice (e2e)"}	::1	545466dd-517e-44c2-8cbc-320e43bc807f
280	2026-12-11 15:18:18.255+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	aed23fd1-03fb-4a4f-b655-1def72e67a7a	status	{"status": "INVOICED"}	{"reason": "Invoice #59 voided: Test invoice (e2e)", "status": "COMPLETED"}	::1	545466dd-517e-44c2-8cbc-320e43bc807f
281	2026-12-11 15:18:19.755+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	f3abb731-54d7-4ab4-9872-75653f1ebd58
282	2026-12-11 15:18:46.275+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	57901d4f-bfea-423f-8bc4-265c3b706fea
283	2026-12-11 15:19:06.903+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	8882165a-99c0-4371-922d-18e4f4e97cae
284	2026-12-14 15:21:50.952+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	c73b311a-c9ac-42c2-91c1-f5340438b281
443	2026-12-17 11:23:27.957+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockCount	c24834a0-c0a6-47e0-b136-feedaca36a50	post	{"status": "OPEN"}	{"status": "POSTED", "changes": [{"itemId": "47c0c63f-379a-458a-9324-0795de6b5eda", "counted": 29, "expected": 28, "difference": 1, "valueCents": 2475}], "counted": 1}	::1	3eb22f3f-7eac-47fe-8249-3a794236da4d
445	2026-12-17 11:24:34.157+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	82599610-5696-457e-b82f-6cebda10099f
444	2026-12-17 11:24:34.157+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	39bba985-023e-49c6-afd7-080fb294c3fc
446	2026-12-17 11:24:35.064+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	f5075e67-4afb-4d61-b4d9-32d017b661ca
285	2026-12-14 15:21:57.406+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	123da176-1dbd-4d5b-b9af-0998bec6dff5	create	\N	{"id": "123da176-1dbd-4d5b-b9af-0998bec6dff5", "vin": null, "jobId": "aed23fd1-03fb-4a4f-b655-1def72e67a7a", "notes": null, "number": 60, "status": "ISSUED", "dueDate": "2027-01-13T00:00:00.000Z", "poNumber": "PO-TODAY-1796898103469", "taxCents": 295, "voidedAt": null, "createdAt": "2026-12-14T09:51:57.340Z", "issueDate": "2026-12-14T00:00:00.000Z", "updatedAt": "2026-12-14T09:51:57.340Z", "billToName": "Aspen Valley Motors", "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 6195, "voidReason": null, "voidedById": null, "billToEmail": "ap@aspenvalleymotors.example.com", "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "billToAddress": "888 Hagenes Burgs\\nEdmonton, AB  T2Z 8D4", "subtotalCents": 5900, "disclaimerText": "Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.", "amountPaidCents": 0, "businessGstNumber": "123456789 RT0001", "customerGstNumber": "856817749 RT0001", "vehicleDescription": null}	::1	5217be79-7544-4f15-bd9e-1f355bf567e0
286	2026-12-14 15:21:57.412+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	aed23fd1-03fb-4a4f-b655-1def72e67a7a	status	{"status": "COMPLETED"}	{"reason": "Invoice #60", "status": "INVOICED"}	::1	5217be79-7544-4f15-bd9e-1f355bf567e0
287	2026-12-14 15:21:59.504+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	123da176-1dbd-4d5b-b9af-0998bec6dff5	void	{"status": "ISSUED"}	{"status": "VOID", "voidReason": "Test invoice (e2e)"}	::1	0c1a6345-42b9-4600-8b57-3d187643f710
292	2026-12-14 15:22:08.12+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	2932c140-2905-4b0c-949e-ad987eff3a96	payment	{"status": "ISSUED", "amountPaidCents": 0}	{"status": "PAID", "amountPaidCents": 73249}	::1	670c250c-717d-427c-9b30-3eaf9ec62671
293	2026-12-14 15:22:08.136+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	status	{"status": "INVOICED"}	{"reason": "Invoice #55 paid", "status": "PAID"}	::1	670c250c-717d-427c-9b30-3eaf9ec62671
294	2026-12-14 15:22:08.407+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	f3a3e7de-1394-4b2d-af99-91e96e63e79c	void	{"voidedAt": null}	{"voidReason": "Test payment (e2e)"}	::1	fd89f179-065d-461e-9501-b8f8b35d0747
295	2026-12-14 15:22:08.415+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	2932c140-2905-4b0c-949e-ad987eff3a96	payment	{"status": "PAID", "amountPaidCents": 73249}	{"status": "ISSUED", "amountPaidCents": 0}	::1	fd89f179-065d-461e-9501-b8f8b35d0747
296	2026-12-14 15:22:08.421+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	status	{"status": "PAID"}	{"reason": "Payment voided: Test payment (e2e)", "status": "INVOICED"}	::1	fd89f179-065d-461e-9501-b8f8b35d0747
298	2026-12-14 15:22:13.719+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	91df7b12-23b5-494f-b9a2-dcfb294b2d45
301	2026-12-14 15:22:16.487+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	31f0ae82-1d91-4fac-baed-b705381e695b	void	{"status": "ISSUED"}	{"status": "VOID", "voidReason": "Test invoice (e2e)"}	::1	c612f568-6f4b-4151-87cf-a06d6fffe9f2
302	2026-12-14 15:22:16.494+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	aed23fd1-03fb-4a4f-b655-1def72e67a7a	status	{"status": "INVOICED"}	{"reason": "Invoice #61 voided: Test invoice (e2e)", "status": "COMPLETED"}	::1	c612f568-6f4b-4151-87cf-a06d6fffe9f2
305	2026-12-14 15:22:23.036+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	16233126-310f-45af-91f1-76a03aa34b7b	create	\N	{"id": "16233126-310f-45af-91f1-76a03aa34b7b", "notes": null, "method": "E_TRANSFER", "voidedAt": null, "createdAt": "2026-12-14T09:52:23.033Z", "reference": "E2E-PAY", "updatedAt": "2026-12-14T09:52:23.033Z", "customerId": "37f9c1c2-ec51-4d2f-82ac-4216113f7260", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "receivedAt": "2026-12-14T09:52:23.031Z", "voidReason": null, "voidedById": null, "allocations": [{"invoiceId": "2932c140-2905-4b0c-949e-ad987eff3a96", "amountCents": 73249}], "amountCents": 73249, "recordedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	19ccf625-81a2-40c9-ba23-1895dfb685d0
306	2026-12-14 15:22:23.051+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	2932c140-2905-4b0c-949e-ad987eff3a96	payment	{"status": "ISSUED", "amountPaidCents": 0}	{"status": "PAID", "amountPaidCents": 73249}	::1	19ccf625-81a2-40c9-ba23-1895dfb685d0
307	2026-12-14 15:22:23.056+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	status	{"status": "INVOICED"}	{"reason": "Invoice #55 paid", "status": "PAID"}	::1	19ccf625-81a2-40c9-ba23-1895dfb685d0
310	2026-12-14 15:22:42.195+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	3279119a-f0d8-431c-bc37-28210cf41312	create	\N	{"id": "3279119a-f0d8-431c-bc37-28210cf41312", "notes": null, "method": "E_TRANSFER", "voidedAt": null, "createdAt": "2026-12-14T09:52:42.192Z", "reference": "E2E-PAY", "updatedAt": "2026-12-14T09:52:42.192Z", "customerId": "37f9c1c2-ec51-4d2f-82ac-4216113f7260", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "receivedAt": "2026-12-14T09:52:42.191Z", "voidReason": null, "voidedById": null, "allocations": [{"invoiceId": "18a4485d-1254-4c02-96e5-e2cf30b082e6", "amountCents": 81649}], "amountCents": 81649, "recordedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	fd768dfd-0a15-4597-a50c-b08c09c17e38
311	2026-12-14 15:22:42.209+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	18a4485d-1254-4c02-96e5-e2cf30b082e6	payment	{"status": "ISSUED", "amountPaidCents": 0}	{"status": "PAID", "amountPaidCents": 81649}	::1	fd768dfd-0a15-4597-a50c-b08c09c17e38
312	2026-12-14 15:22:42.215+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	status	{"status": "INVOICED"}	{"reason": "Invoice #46 paid", "status": "PAID"}	::1	fd768dfd-0a15-4597-a50c-b08c09c17e38
317	2026-12-14 15:24:14.575+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	81462d18-8cd4-4eb3-b73d-9867d732870b
326	2026-12-14 15:24:24.04+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	9208d040-c7be-47d9-9241-a18fc2cf3754	create	\N	{"id": "9208d040-c7be-47d9-9241-a18fc2cf3754", "notes": null, "method": "E_TRANSFER", "voidedAt": null, "createdAt": "2026-12-14T09:54:24.037Z", "reference": "E2E-PAY", "updatedAt": "2026-12-14T09:54:24.037Z", "customerId": "37f9c1c2-ec51-4d2f-82ac-4216113f7260", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "receivedAt": "2026-12-14T09:54:24.036Z", "voidReason": null, "voidedById": null, "allocations": [{"invoiceId": "18a4485d-1254-4c02-96e5-e2cf30b082e6", "amountCents": 81649}], "amountCents": 81649, "recordedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	bcf59c58-1972-4093-9dda-5b96089f01ee
327	2026-12-14 15:24:24.054+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	18a4485d-1254-4c02-96e5-e2cf30b082e6	payment	{"status": "ISSUED", "amountPaidCents": 0}	{"status": "PAID", "amountPaidCents": 81649}	::1	bcf59c58-1972-4093-9dda-5b96089f01ee
328	2026-12-14 15:24:24.07+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	status	{"status": "INVOICED"}	{"reason": "Invoice #46 paid", "status": "PAID"}	::1	bcf59c58-1972-4093-9dda-5b96089f01ee
332	2026-12-14 15:24:25.796+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	013f5e76-cdfd-4e47-8547-71ccf1ae096c
333	2026-12-14 15:24:42.61+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	317e1a0f-56bb-42fb-819e-8a09bb53578a
299	2026-12-14 15:22:15.705+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	31f0ae82-1d91-4fac-baed-b705381e695b	create	\N	{"id": "31f0ae82-1d91-4fac-baed-b705381e695b", "vin": null, "jobId": "aed23fd1-03fb-4a4f-b655-1def72e67a7a", "notes": null, "number": 61, "status": "ISSUED", "dueDate": "2027-01-13T00:00:00.000Z", "poNumber": "PO-TODAY-1796898103469", "taxCents": 295, "voidedAt": null, "createdAt": "2026-12-14T09:52:15.690Z", "issueDate": "2026-12-14T00:00:00.000Z", "updatedAt": "2026-12-14T09:52:15.690Z", "billToName": "Aspen Valley Motors", "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 6195, "voidReason": null, "voidedById": null, "billToEmail": "ap@aspenvalleymotors.example.com", "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "billToAddress": "888 Hagenes Burgs\\nEdmonton, AB  T2Z 8D4", "subtotalCents": 5900, "disclaimerText": "Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.", "amountPaidCents": 0, "businessGstNumber": "123456789 RT0001", "customerGstNumber": "856817749 RT0001", "vehicleDescription": null}	::1	0da50506-996f-4cc9-8075-a49c536a0ee9
300	2026-12-14 15:22:15.707+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	aed23fd1-03fb-4a4f-b655-1def72e67a7a	status	{"status": "COMPLETED"}	{"reason": "Invoice #61", "status": "INVOICED"}	::1	0da50506-996f-4cc9-8075-a49c536a0ee9
303	2026-12-14 15:22:18.054+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	e005c7db-4d2f-4708-9424-e5d9bd331476
304	2026-12-14 15:22:20.685+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	8f677d99-40ea-4857-a54f-09bc00c0ced5
308	2026-12-14 15:22:25.63+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	69e3912f-a5ff-425e-8420-5345f88fa2c4
309	2026-12-14 15:22:40.15+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	58743a00-5963-4786-a8a8-787caa69af83
313	2026-12-14 15:22:42.491+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	3279119a-f0d8-431c-bc37-28210cf41312	void	{"voidedAt": null}	{"voidReason": "Test payment (e2e)"}	::1	1518b7f0-8442-4d51-b11c-0dafcf679c23
314	2026-12-14 15:22:42.5+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	18a4485d-1254-4c02-96e5-e2cf30b082e6	payment	{"status": "PAID", "amountPaidCents": 81649}	{"status": "ISSUED", "amountPaidCents": 0}	::1	1518b7f0-8442-4d51-b11c-0dafcf679c23
315	2026-12-14 15:22:42.508+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	status	{"status": "PAID"}	{"reason": "Payment voided: Test payment (e2e)", "status": "INVOICED"}	::1	1518b7f0-8442-4d51-b11c-0dafcf679c23
316	2026-12-14 15:22:43.723+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	afeb702a-7382-4e3a-8200-6ee39208cf82
318	2026-12-14 15:24:16.878+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	690513ee-07ad-42c9-b35b-885196f2ba51	create	\N	{"id": "690513ee-07ad-42c9-b35b-885196f2ba51", "notes": null, "method": "E_TRANSFER", "voidedAt": null, "createdAt": "2026-12-14T09:54:16.875Z", "reference": "E2E-PAY", "updatedAt": "2026-12-14T09:54:16.875Z", "customerId": "37f9c1c2-ec51-4d2f-82ac-4216113f7260", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "receivedAt": "2026-12-14T09:54:16.873Z", "voidReason": null, "voidedById": null, "allocations": [{"invoiceId": "18a4485d-1254-4c02-96e5-e2cf30b082e6", "amountCents": 81649}], "amountCents": 81649, "recordedById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	33aa18b4-45bb-49a4-8961-5612cb3b34bb
319	2026-12-14 15:24:16.894+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	18a4485d-1254-4c02-96e5-e2cf30b082e6	payment	{"status": "ISSUED", "amountPaidCents": 0}	{"status": "PAID", "amountPaidCents": 81649}	::1	33aa18b4-45bb-49a4-8961-5612cb3b34bb
320	2026-12-14 15:24:16.899+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	status	{"status": "INVOICED"}	{"reason": "Invoice #46 paid", "status": "PAID"}	::1	33aa18b4-45bb-49a4-8961-5612cb3b34bb
321	2026-12-14 15:24:17.217+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	690513ee-07ad-42c9-b35b-885196f2ba51	void	{"voidedAt": null}	{"voidReason": "Test payment (e2e)"}	::1	4c03d81c-85de-45ee-9fe1-dbc21f4e15aa
322	2026-12-14 15:24:17.226+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	18a4485d-1254-4c02-96e5-e2cf30b082e6	payment	{"status": "PAID", "amountPaidCents": 81649}	{"status": "ISSUED", "amountPaidCents": 0}	::1	4c03d81c-85de-45ee-9fe1-dbc21f4e15aa
323	2026-12-14 15:24:17.235+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	status	{"status": "PAID"}	{"reason": "Payment voided: Test payment (e2e)", "status": "INVOICED"}	::1	4c03d81c-85de-45ee-9fe1-dbc21f4e15aa
324	2026-12-14 15:24:18.377+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	260572ac-d6d0-46e6-bcf6-1618064be09e
325	2026-12-14 15:24:22.051+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	d3d05716-4b61-48ab-ab0a-f4333b32504b
329	2026-12-14 15:24:24.436+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	9208d040-c7be-47d9-9241-a18fc2cf3754	void	{"voidedAt": null}	{"voidReason": "Test payment (e2e)"}	::1	4e816286-de42-4aa9-a11d-bddf1ea85acc
330	2026-12-14 15:24:24.44+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	18a4485d-1254-4c02-96e5-e2cf30b082e6	payment	{"status": "PAID", "amountPaidCents": 81649}	{"status": "ISSUED", "amountPaidCents": 0}	::1	4e816286-de42-4aa9-a11d-bddf1ea85acc
331	2026-12-14 15:24:24.446+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	status	{"status": "PAID"}	{"reason": "Payment voided: Test payment (e2e)", "status": "INVOICED"}	::1	4e816286-de42-4aa9-a11d-bddf1ea85acc
334	2026-12-14 16:40:01.002+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	::1	3a406dd6-add7-4407-9c0b-d158c9e1fd41
335	2026-12-14 16:40:08.412+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Payment	51e7524c-fafe-4824-8660-e2b477548255	create	\N	{"id": "51e7524c-fafe-4824-8660-e2b477548255", "notes": null, "method": "CHEQUE", "voidedAt": null, "createdAt": "2026-12-14T11:10:08.405Z", "reference": null, "updatedAt": "2026-12-14T11:10:08.405Z", "customerId": "a2b6084b-7f96-4d34-9507-5a724d21c281", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "receivedAt": "2026-12-14T11:10:08.403Z", "voidReason": null, "voidedById": null, "allocations": [{"invoiceId": "fbfc92dd-3d9f-4e5e-8fc0-704b4b7146fa", "amountCents": 8836}], "amountCents": 8836, "recordedById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	3274a671-1503-4c71-81fc-6c1f52d1d264
336	2026-12-14 16:40:08.429+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Invoice	fbfc92dd-3d9f-4e5e-8fc0-704b4b7146fa	payment	{"status": "ISSUED", "amountPaidCents": 0}	{"status": "PAID", "amountPaidCents": 8836}	::1	3274a671-1503-4c71-81fc-6c1f52d1d264
337	2026-12-14 16:40:08.436+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	58662fdc-372a-4e68-bed6-45596eae630a	status	{"status": "INVOICED"}	{"reason": "Invoice #48 paid", "status": "PAID"}	::1	3274a671-1503-4c71-81fc-6c1f52d1d264
338	2026-12-14 16:50:28.402+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Payment	e26199a8-d26c-4ce8-949b-7338a13d8388	create	\N	{"id": "e26199a8-d26c-4ce8-949b-7338a13d8388", "notes": null, "method": "CREDIT_CARD", "voidedAt": null, "createdAt": "2026-12-14T11:20:28.400Z", "reference": null, "updatedAt": "2026-12-14T11:20:28.400Z", "customerId": "37f9c1c2-ec51-4d2f-82ac-4216113f7260", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "receivedAt": "2026-12-14T11:20:28.398Z", "voidReason": null, "voidedById": null, "allocations": [], "amountCents": 50000, "recordedById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	ee91540f-67f4-42fb-8064-a6a83706b2e1
339	2026-12-14 16:56:14.644+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	{"activeLocationId": null}	::1	66cd840c-b230-4b21-b247-99c9e82c8acd
340	2026-12-14 16:58:35.93+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": "2c4ea051-0eab-4189-891e-0ce4326326bb"}	::1	6e321e1d-7731-4a19-b27c-c045301f8e9b
341	2026-12-14 16:58:43.305+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	7e860088-ba6a-4352-8429-ec15ff720703	create	\N	{"id": "7e860088-ba6a-4352-8429-ec15ff720703", "notes": null, "method": "CHEQUE", "voidedAt": null, "createdAt": "2026-12-14T11:28:43.303Z", "reference": null, "updatedAt": "2026-12-14T11:28:43.303Z", "customerId": "37f9c1c2-ec51-4d2f-82ac-4216113f7260", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "receivedAt": "2026-12-14T11:28:43.302Z", "voidReason": null, "voidedById": null, "allocations": [{"invoiceId": "f866c340-4c20-40ea-b7de-1f0477326ac7", "amountCents": 11246}, {"invoiceId": "18a4485d-1254-4c02-96e5-e2cf30b082e6", "amountCents": 38754}], "amountCents": 50000, "recordedById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	2579c8ec-95b2-4d4c-950f-1907f769e450
342	2026-12-14 16:58:43.315+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	f866c340-4c20-40ea-b7de-1f0477326ac7	payment	{"status": "ISSUED", "amountPaidCents": 0}	{"status": "PAID", "amountPaidCents": 11246}	::1	2579c8ec-95b2-4d4c-950f-1907f769e450
343	2026-12-14 16:58:43.322+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	ad823400-61d1-4929-ba47-12d4df5ce747	status	{"status": "INVOICED"}	{"reason": "Invoice #42 paid", "status": "PAID"}	::1	2579c8ec-95b2-4d4c-950f-1907f769e450
344	2026-12-14 16:58:43.326+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	18a4485d-1254-4c02-96e5-e2cf30b082e6	payment	{"status": "ISSUED", "amountPaidCents": 0}	{"status": "PARTIALLY_PAID", "amountPaidCents": 38754}	::1	2579c8ec-95b2-4d4c-950f-1907f769e450
345	2026-12-14 16:59:40.299+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": "2c4ea051-0eab-4189-891e-0ce4326326bb"}	{"activeLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	::1	2f3761f7-e71e-4beb-921f-3ee4eeb41baf
346	2026-12-14 16:59:51.386+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Payment	e26199a8-d26c-4ce8-949b-7338a13d8388	void	{"voidedAt": null}	{"voidReason": "not using"}	::1	3d44cd51-7a33-4b57-90b0-12843caecb33
347	2026-12-14 17:02:04.77+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	515eec70-c3eb-4efa-923e-221175767533
348	2026-12-14 17:02:04.815+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	ae6486e2-b3fe-42b0-826f-fd7e873ea3fa
349	2026-12-14 17:02:05.951+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	b8ba6016-cf2d-49db-aece-b669fffbfa11
350	2026-12-14 17:02:05.954+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	166ac09f-f985-4e29-b1ca-65f79e30c642
351	2026-12-14 17:02:17.681+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	4ea6b128-3c0a-4022-beb5-1840eadc436d
352	2026-12-14 17:02:18.11+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	aa8281d9-3731-4443-ab85-b099d14884c5
353	2026-12-14 17:06:04.685+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	{"activeLocationId": null}	::1	fb33300a-847b-45a6-ae14-1516ad6bc070
354	2026-12-14 17:08:43.289+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	b751ff92-a767-41bd-a02a-04dc7b4498c6
355	2026-12-14 17:08:43.362+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	168d7a6b-5792-4bf8-9b3e-e96ec8a0d516
356	2026-12-14 17:08:43.619+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	16233126-310f-45af-91f1-76a03aa34b7b	void	{"voidedAt": null}	{"voidReason": "Reset after testing"}	::1	2c4433e8-706e-4960-be93-b4ab948b4915
357	2026-12-14 17:08:43.632+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	2932c140-2905-4b0c-949e-ad987eff3a96	payment	{"status": "PAID", "amountPaidCents": 73249}	{"status": "ISSUED", "amountPaidCents": 0}	::1	2c4433e8-706e-4960-be93-b4ab948b4915
358	2026-12-14 17:08:43.64+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	status	{"status": "PAID"}	{"reason": "Payment voided: Reset after testing", "status": "INVOICED"}	::1	2c4433e8-706e-4960-be93-b4ab948b4915
359	2026-12-14 17:08:43.718+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Payment	51e7524c-fafe-4824-8660-e2b477548255	void	{"voidedAt": null}	{"voidReason": "Reset after testing"}	::1	d19f2a06-4258-4900-9b98-6dd42b6d4405
360	2026-12-14 17:08:43.723+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Invoice	fbfc92dd-3d9f-4e5e-8fc0-704b4b7146fa	payment	{"status": "PAID", "amountPaidCents": 8836}	{"status": "ISSUED", "amountPaidCents": 0}	::1	d19f2a06-4258-4900-9b98-6dd42b6d4405
361	2026-12-14 17:08:43.725+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	58662fdc-372a-4e68-bed6-45596eae630a	status	{"status": "PAID"}	{"reason": "Payment voided: Reset after testing", "status": "INVOICED"}	::1	d19f2a06-4258-4900-9b98-6dd42b6d4405
362	2026-12-14 17:08:43.8+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	7e860088-ba6a-4352-8429-ec15ff720703	void	{"voidedAt": null}	{"voidReason": "Reset after testing"}	::1	2b01b7a4-67c2-4bea-b3e6-8ada41a2ba46
363	2026-12-14 17:08:43.805+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	f866c340-4c20-40ea-b7de-1f0477326ac7	payment	{"status": "PAID", "amountPaidCents": 11246}	{"status": "ISSUED", "amountPaidCents": 0}	::1	2b01b7a4-67c2-4bea-b3e6-8ada41a2ba46
364	2026-12-14 17:08:43.807+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	ad823400-61d1-4929-ba47-12d4df5ce747	status	{"status": "PAID"}	{"reason": "Payment voided: Reset after testing", "status": "INVOICED"}	::1	2b01b7a4-67c2-4bea-b3e6-8ada41a2ba46
365	2026-12-14 17:08:43.81+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	18a4485d-1254-4c02-96e5-e2cf30b082e6	payment	{"status": "PARTIALLY_PAID", "amountPaidCents": 38754}	{"status": "ISSUED", "amountPaidCents": 0}	::1	2b01b7a4-67c2-4bea-b3e6-8ada41a2ba46
366	2026-12-14 17:08:43.873+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	7b7e1618-792b-458a-97f0-0a2dbf9201cc
367	2026-12-15 10:51:29.146+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	af3031cb-e23d-4853-a398-979d331c27cd
368	2026-12-15 10:51:30.738+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	9252e5d9-a0b5-4423-b676-58c62d4962de
369	2026-12-15 10:51:47.518+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	91f51ba2-68c4-4cdb-85f1-816acaa799fe
370	2026-12-15 10:51:47.904+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	9d2514be-ff06-41c3-83ba-4877b5030b91
371	2026-12-15 10:52:05.738+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	34e742f7-7cee-4bcc-8c4b-b3b9ae4ab6c9
372	2026-12-15 10:52:06.155+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	c0f29795-a37f-438d-b668-d7b7029fc567
373	2026-12-15 10:52:52.402+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	70cd02c8-351b-4f95-95b0-8f03de572131
374	2026-12-15 10:52:52.404+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	46b66aea-1a6c-44f3-8059-33c8032eada3
375	2026-12-15 10:53:06.096+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	25488a25-8ff7-45a6-87e5-e96784a6c157
376	2026-12-15 10:53:06.537+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	2b930656-0398-44f9-9a24-dc1f279f00cd
377	2026-12-16 16:05:14.194+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	2730b21e-7585-464a-8569-bc34ecb9c9e6
378	2026-12-16 16:05:14.23+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	02e07a2b-3324-4353-a786-75554fdb7184
379	2026-12-16 16:05:21.523+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	866fc272-0c16-4aa9-97b4-1ab0d2834abe	adjust	\N	{"id": "866fc272-0c16-4aa9-97b4-1ab0d2834abe", "note": "E2E delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "1ec666f6-e8f4-44f4-8eba-6238e06e8b5b", "reason": "RECEIVED", "quantity": "2", "createdAt": "2026-12-16T10:35:21.493Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": 3850, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	142e6a6a-76dd-4ad0-8092-4539e01bcff8
380	2026-12-16 16:05:21.785+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	28a991bc-5ebb-4d3d-bbff-b0d5014c84f1	adjust	\N	{"id": "28a991bc-5ebb-4d3d-bbff-b0d5014c84f1", "note": "E2E delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "1ec666f6-e8f4-44f4-8eba-6238e06e8b5b", "reason": "RECEIVED", "quantity": "2", "createdAt": "2026-12-16T10:35:21.778Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": 3850, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	45c85e41-eb05-4c11-bc7f-4b2ca07e4d7e
381	2026-12-16 16:05:22.08+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	ef9db5d9-4ada-47a2-9a5e-8ee8ab4dfeb0	adjust	\N	{"id": "ef9db5d9-4ada-47a2-9a5e-8ee8ab4dfeb0", "note": null, "type": "ADJUSTMENT", "jobId": null, "itemId": "1ec666f6-e8f4-44f4-8eba-6238e06e8b5b", "reason": "DAMAGED", "quantity": "-2", "createdAt": "2026-12-16T10:35:22.077Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": -3850, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	0e3023fa-dcb4-4987-b799-37f72116bf44
382	2026-12-16 16:05:29.953+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	f4dc3500-3d97-4005-9e49-a13cc564952f
383	2026-12-16 16:05:29.955+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	28fee32e-8633-4b56-97c2-113e61117532
384	2026-12-16 16:05:40.166+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	dd016a95-ce71-4dce-8ec4-9f4a413ecf59
385	2026-12-16 16:05:40.168+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	79a45aa1-90b7-48ed-a5d2-fad7091f3937
386	2026-12-16 16:05:42.633+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	fed31fdf-d534-48cc-9ac5-36d1131453d0	adjust	\N	{"id": "fed31fdf-d534-48cc-9ac5-36d1131453d0", "note": "E2E delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "1ec666f6-e8f4-44f4-8eba-6238e06e8b5b", "reason": "RECEIVED", "quantity": "2", "createdAt": "2026-12-16T10:35:42.628Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": 3850, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	32b490ba-f67d-4753-9f9b-35da38c64e08
387	2026-12-16 16:05:42.644+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	f31d6b70-3dcb-432a-9cbf-d3a3c83c069c	adjust	\N	{"id": "f31d6b70-3dcb-432a-9cbf-d3a3c83c069c", "note": "E2E delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "1ec666f6-e8f4-44f4-8eba-6238e06e8b5b", "reason": "RECEIVED", "quantity": "2", "createdAt": "2026-12-16T10:35:42.640Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": 3850, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	20c801f1-0fb1-4800-8b38-25505b3ff101
388	2026-12-16 16:05:50.099+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	d7bad70d-7ac8-423e-bc57-4f2bf2bae9f6
389	2026-12-16 16:05:50.154+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	347f958b-3942-4a6f-8b73-adefec357163
390	2026-12-16 16:07:03.734+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	f3189e1f-a00d-49b2-99b2-dd8b973a6fc7
391	2026-12-16 16:07:03.735+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	50f18334-16a4-46fe-b587-d1029b2d2a14
392	2026-12-16 16:07:06.935+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	895642d7-c1d8-4845-93d9-7d5338ef0903	adjust	\N	{"id": "895642d7-c1d8-4845-93d9-7d5338ef0903", "note": "E2E delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "62924c20-3883-466f-8f35-3994f9610a07", "reason": "RECEIVED", "quantity": "2", "createdAt": "2026-12-16T10:37:06.932Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": 3850, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	fa84d876-a61e-457f-905d-860bbde4cc30
393	2026-12-16 16:07:07.081+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	2a57788a-0e5e-4beb-a38d-62d58773e4ad	adjust	\N	{"id": "2a57788a-0e5e-4beb-a38d-62d58773e4ad", "note": "E2E delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "1ec666f6-e8f4-44f4-8eba-6238e06e8b5b", "reason": "RECEIVED", "quantity": "2", "createdAt": "2026-12-16T10:37:07.077Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": 3850, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	8d085eee-9c22-40d6-b337-e39d5db92b59
398	2026-12-16 16:07:22.146+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	f9528010-d588-4c0a-b387-b795d6475580
394	2026-12-16 16:07:07.443+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	19edb714-79d9-4e40-b6a9-df1096ac59c6	adjust	\N	{"id": "19edb714-79d9-4e40-b6a9-df1096ac59c6", "note": null, "type": "ADJUSTMENT", "jobId": null, "itemId": "62924c20-3883-466f-8f35-3994f9610a07", "reason": "DAMAGED", "quantity": "-2", "createdAt": "2026-12-16T10:37:07.439Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": -2158, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	7396d7b6-7985-42cc-be9f-20ccec5d2ad4
396	2026-12-16 16:07:09.532+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	06fc6a89-f22a-48ca-b407-ce1e8f0cbad4
397	2026-12-16 16:07:09.589+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	8858562f-4a83-46fd-be6d-8c51ae3302d7
402	2026-12-16 16:09:11.932+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	3f5f404a-841b-4eb0-809f-91b774da6d7d
416	2026-12-16 16:09:28.205+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	e9a3438f-fbea-42ed-8c2b-6dc90379aa95	create	\N	{"id": "e9a3438f-fbea-42ed-8c2b-6dc90379aa95", "lines": [{"code": "WS-STD", "quantity": "2", "description": "Windshield replacement - standard", "lineTotalCents": 69437, "unitPriceCents": 33065}], "number": 110, "status": "QUOTE", "poNumber": "PO-E2E-1", "taxCents": 3307, "createdAt": "2026-12-16T10:39:28.179Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-16T10:39:28.179Z", "vehicleId": null, "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 69437, "cancelledAt": null, "completedAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": null, "customerNotes": null, "subtotalCents": 66130, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": null, "customerGstNumber": "856817749 RT0001"}	::1	33d7750c-b060-454d-915e-6f6c9b296239
395	2026-12-16 16:07:07.654+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	29e84b1c-6370-4656-a768-ad101e5cc876	adjust	\N	{"id": "29e84b1c-6370-4656-a768-ad101e5cc876", "note": null, "type": "ADJUSTMENT", "jobId": null, "itemId": "1ec666f6-e8f4-44f4-8eba-6238e06e8b5b", "reason": "DAMAGED", "quantity": "-2", "createdAt": "2026-12-16T10:37:07.650Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": -3850, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	1d0f1622-11fe-46f8-900a-5aba576fafb6
399	2026-12-16 16:07:22.523+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	06b2f99d-01c6-498b-8c2e-f6fbc505b716
401	2026-12-16 16:09:11.928+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	6a744719-76f7-43d6-86cb-1560fcf5e7df
403	2026-12-16 16:09:11.935+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	f4f96e85-a854-4527-86ce-11fbc7cbabde
417	2026-12-16 16:09:28.333+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	0ec7143f-6f56-47a2-82c1-5b5b5279848d	create	\N	{"id": "0ec7143f-6f56-47a2-82c1-5b5b5279848d", "lines": [{"code": "WS-STD", "quantity": "2", "description": "Windshield replacement - standard", "lineTotalCents": 69437, "unitPriceCents": 33065}], "number": 111, "status": "QUOTE", "poNumber": "PO-E2E-1", "taxCents": 3307, "createdAt": "2026-12-16T10:39:28.312Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-16T10:39:28.312Z", "vehicleId": null, "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 69437, "cancelledAt": null, "completedAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": null, "customerNotes": null, "subtotalCents": 66130, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": null, "customerGstNumber": "856817749 RT0001"}	::1	881c6482-d407-428b-bac7-a0c761c50f4d
418	2026-12-16 16:09:30.821+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	0ec7143f-6f56-47a2-82c1-5b5b5279848d	status	{"status": "QUOTE"}	{"reason": null, "status": "IN_PROGRESS"}	::1	61795cac-3b03-4773-9118-6759292c867a
419	2026-12-16 16:09:31.024+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobNote	5610e8a5-d3a5-47eb-b0b3-a2fb67673b66	create	\N	{"id": "5610e8a5-d3a5-47eb-b0b3-a2fb67673b66", "body": "Old glass cracked on removal", "jobId": "0ec7143f-6f56-47a2-82c1-5b5b5279848d", "authorId": "560149fc-7114-4c5c-80ae-c686b0891c84", "createdAt": "2026-12-16T10:39:31.021Z", "deletedAt": null}	::1	ee505654-02c3-497f-8843-5f524ae82b54
420	2026-12-16 16:09:31.171+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	0ec7143f-6f56-47a2-82c1-5b5b5279848d	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	cb2d24e5-10e5-440a-8c1d-5786c4f64aee
421	2026-12-16 16:09:31.321+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	e9a3438f-fbea-42ed-8c2b-6dc90379aa95	status	{"status": "QUOTE"}	{"reason": null, "status": "IN_PROGRESS"}	::1	52f36ac3-de06-47f8-83ad-12a6b4103b41
422	2026-12-16 16:09:31.676+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	JobNote	b7840bcf-6e46-413c-911c-2bf0cd398851	create	\N	{"id": "b7840bcf-6e46-413c-911c-2bf0cd398851", "body": "Old glass cracked on removal", "jobId": "e9a3438f-fbea-42ed-8c2b-6dc90379aa95", "authorId": "560149fc-7114-4c5c-80ae-c686b0891c84", "createdAt": "2026-12-16T10:39:31.674Z", "deletedAt": null}	::1	5bbbe29c-9afb-4e6f-9b1b-50ee7237d165
423	2026-12-16 16:09:32.069+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	e9a3438f-fbea-42ed-8c2b-6dc90379aa95	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	5b1699d1-90b0-4468-bec3-bcdb7387ead2
400	2026-12-16 16:09:11.925+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	e6250f87-6941-47cf-b5c2-01bbbfe063a9
406	2026-12-16 16:09:18+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	\N	\N	User	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	login	\N	\N	::1	2256e83f-5fe8-4305-9ea7-2e53df6902b7
408	2026-12-16 16:09:20.126+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_unlock	\N	\N	::1	f5392e5b-ba53-47bd-b143-bf63c012b0ea
409	2026-12-16 16:09:20.154+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	device_unlock	\N	\N	::1	5295d6e0-d087-4b2b-b833-105c25bd3e35
404	2026-12-16 16:09:13.432+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	80ecbf83-bef2-4d38-a472-a0c6d90c43c0	create	\N	{"id": "80ecbf83-bef2-4d38-a472-a0c6d90c43c0", "lines": [{"code": null, "quantity": "1", "description": "Rock chip repair (e2e)", "lineTotalCents": 6195, "unitPriceCents": 5900}], "number": 108, "status": "SCHEDULED", "poNumber": "PO-TODAY-1797417553248", "taxCents": 295, "createdAt": "2026-12-16T10:39:13.356Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-16T10:39:13.356Z", "vehicleId": null, "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 6195, "cancelledAt": null, "completedAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": "2026-12-16T11:44:13.248Z", "customerNotes": null, "subtotalCents": 5900, "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "quoteExpiresAt": null, "scheduledStart": "2026-12-16T10:44:13.248Z", "customerGstNumber": "856817749 RT0001"}	::1	a00bf983-f27f-458e-9818-ee2310f65978
407	2026-12-16 16:09:18.003+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	\N	\N	User	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	login	\N	\N	::1	52a291ee-1062-4cb2-8618-a96ded8df6f0
412	2026-12-16 16:09:24.587+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	5db78731-6330-40fa-9eaf-af24f8b865dd	status	{"status": "SCHEDULED"}	{"reason": null, "status": "IN_PROGRESS"}	::1	7e906ce5-ffe1-4c57-9122-d80db64bec90
405	2026-12-16 16:09:13.456+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	5db78731-6330-40fa-9eaf-af24f8b865dd	create	\N	{"id": "5db78731-6330-40fa-9eaf-af24f8b865dd", "lines": [{"code": null, "quantity": "1", "description": "Rock chip repair (e2e)", "lineTotalCents": 6195, "unitPriceCents": 5900}], "number": 109, "status": "SCHEDULED", "poNumber": "PO-TODAY-1797417553223", "taxCents": 295, "createdAt": "2026-12-16T10:39:13.437Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-16T10:39:13.437Z", "vehicleId": null, "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 6195, "cancelledAt": null, "completedAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": "2026-12-16T11:44:13.223Z", "customerNotes": null, "subtotalCents": 5900, "assignedUserId": "39249bb2-6a22-4773-ae57-0d93bf2c4e8a", "quoteExpiresAt": null, "scheduledStart": "2026-12-16T10:44:13.223Z", "customerGstNumber": "856817749 RT0001"}	::1	04e2dc88-5af8-4150-9bc6-470682537503
410	2026-12-16 16:09:21.06+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	bbd3a35b-5e1a-4e92-8e74-52ea63158452
411	2026-12-16 16:09:21.071+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	4bfba6f2-78d1-4bd7-a55a-52289b6ade2b
413	2026-12-16 16:09:24.596+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	80ecbf83-bef2-4d38-a472-a0c6d90c43c0	status	{"status": "SCHEDULED"}	{"reason": null, "status": "IN_PROGRESS"}	::1	52e2cece-1352-4825-9109-8ed215a9b961
414	2026-12-16 16:09:25.427+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	80ecbf83-bef2-4d38-a472-a0c6d90c43c0	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	66fe6f51-4daa-44d1-ac41-5fb11c649eb6
415	2026-12-16 16:09:25.428+05:30	f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	5db78731-6330-40fa-9eaf-af24f8b865dd	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	0c674b3b-6602-4211-867e-53043ede30e4
424	2026-12-16 18:35:36.907+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	b7072e9d-c40e-4508-9ad9-183751a61c01
425	2026-12-16 18:36:30.865+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	1115c75a-37ab-4e8b-a2b2-5455ca711030
426	2026-12-16 18:39:30.066+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	18c355a8-120b-428c-82f2-61e68ae1e700
427	2026-12-16 18:39:36.145+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	7469889a-1921-4708-a3d0-87610bb84932
428	2026-12-16 18:39:39.698+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	85134dd5-1d28-49cc-bf31-ced44dbe0d73
429	2026-12-16 18:39:43.303+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	224c10a6-b9fb-4665-af11-d5a62d56f234
430	2026-12-16 18:39:57.042+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	20e444b9-2e16-4ae9-9b2e-6218b10d7f82
431	2026-12-16 18:41:57.361+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockMovement	27e12045-ab2c-4d98-8322-f4e7f9e6d2e7	adjust	\N	{"id": "27e12045-ab2c-4d98-8322-f4e7f9e6d2e7", "note": null, "type": "ADJUSTMENT", "jobId": null, "itemId": "b9a82e1c-54c1-4372-b198-4ac9da3d69b4", "reason": "RECEIVED", "quantity": "10", "createdAt": "2026-12-16T13:11:57.346Z", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "valueCents": 185000, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	4b9a2733-1231-4e33-8563-2f22950665e7
432	2026-12-16 18:43:26.492+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	logout	\N	\N	::1	44254d01-9496-4144-96f8-159a8e9ca838
433	2026-12-16 18:46:53.145+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login_failed	\N	\N	::1	b639df19-d6e3-414d-a620-8cae9c93b295
434	2026-12-16 18:47:04.593+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	de79d02c-59d9-4780-9987-5fedc1943f02
436	2026-12-17 11:23:16.772+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	29ca83c2-d2f1-4ee7-ab77-a0719c3653f8
435	2026-12-17 11:23:16.772+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	4ea5fce2-e930-473e-bd6e-d38a4845a3ea
437	2026-12-17 11:23:18.83+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	edd03042-d044-409a-9957-177fd8de58de
438	2026-12-17 11:23:22.972+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	a72d12c9-b2a0-4341-99cf-088f06744213	create	\N	{"id": "a72d12c9-b2a0-4341-99cf-088f06744213", "note": "E2E count", "parts": 12, "number": 1, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:53:22.961Z", "updatedAt": "2026-12-17T05:53:22.961Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": null}	::1	36aa8916-9eab-49f3-a38d-85c1785fe428
464	2026-12-17 11:25:25.957+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	6ebff5db-8d10-47d2-887d-45800e464c8a	create	\N	{"id": "6ebff5db-8d10-47d2-887d-45800e464c8a", "note": "Screenshot check", "parts": 12, "number": 6, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:55:25.954Z", "updatedAt": "2026-12-17T05:55:25.954Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": null}	::1	abec0e37-661b-4fc6-82e1-d73161d0f665
465	2026-12-17 11:25:26.385+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	6ebff5db-8d10-47d2-887d-45800e464c8a	count	[{"itemId": "6593d793-3b89-4783-96ad-061a875073f7", "counted": null}]	[{"itemId": "6593d793-3b89-4783-96ad-061a875073f7", "counted": 2}]	::1	efd02ea9-546a-4890-8f15-e578434f84f7
466	2026-12-17 11:25:26.425+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	6ebff5db-8d10-47d2-887d-45800e464c8a	count	[{"itemId": "b9a82e1c-54c1-4372-b198-4ac9da3d69b4", "counted": null}]	[{"itemId": "b9a82e1c-54c1-4372-b198-4ac9da3d69b4", "counted": 5}]	::1	5b7216a3-2520-4e26-b959-3e3c3b26b322
467	2026-12-17 11:26:41.705+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	6e619148-114f-492b-90c2-7b77e9fc8265
469	2026-12-17 11:26:42.984+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	82c73bc6-8d9b-4556-8def-39dafbe104b3	create	\N	{"id": "82c73bc6-8d9b-4556-8def-39dafbe104b3", "note": "Screenshot check", "parts": 12, "number": 7, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:56:42.982Z", "updatedAt": "2026-12-17T05:56:42.982Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": null}	::1	6a9a2e43-8c84-4374-a613-898af275f5cf
470	2026-12-17 11:26:43.263+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	82c73bc6-8d9b-4556-8def-39dafbe104b3	count	[{"itemId": "6593d793-3b89-4783-96ad-061a875073f7", "counted": null}]	[{"itemId": "6593d793-3b89-4783-96ad-061a875073f7", "counted": 2}]	::1	a549fb94-36fc-4058-8f64-07949c0087a7
471	2026-12-17 11:26:43.313+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	82c73bc6-8d9b-4556-8def-39dafbe104b3	count	[{"itemId": "b9a82e1c-54c1-4372-b198-4ac9da3d69b4", "counted": null}]	[{"itemId": "b9a82e1c-54c1-4372-b198-4ac9da3d69b4", "counted": 5}]	::1	a8c2c8c3-c9cc-431b-91a0-013867ee34c5
472	2026-12-17 11:26:46.797+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	82c73bc6-8d9b-4556-8def-39dafbe104b3	cancel	{"id": "82c73bc6-8d9b-4556-8def-39dafbe104b3", "note": "Screenshot check", "number": 7, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:56:42.982Z", "updatedAt": "2026-12-17T05:56:43.309Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": null}	{"id": "82c73bc6-8d9b-4556-8def-39dafbe104b3", "note": "Screenshot check", "number": 7, "status": "CANCELLED", "postedAt": null, "createdAt": "2026-12-17T05:56:42.982Z", "updatedAt": "2026-12-17T05:56:46.796Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": "2026-12-17T05:56:46.795Z", "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	f15b7940-e49a-466b-a090-f186467ff904
473	2026-12-17 11:27:53.03+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	00ba7c2c-e31e-4342-8f25-e07e7ed269f3
477	2026-12-17 11:27:54.44+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	f56ac3b9-f18e-4ad4-886a-0cfa7e824aa3
485	2026-12-17 11:27:59.745+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockCount	e677907a-3f83-49bc-b820-a7626d7cef40	count	[{"itemId": "47c0c63f-379a-458a-9324-0795de6b5eda", "counted": null}]	[{"itemId": "47c0c63f-379a-458a-9324-0795de6b5eda", "counted": 29}]	::1	bd96d51f-6678-4533-8b78-390554e68a15
486	2026-12-17 11:28:00.806+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	3fbd3ebe-7210-460e-ae7c-a1aa9edf5487
488	2026-12-17 11:28:02.119+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	68111ba1-6431-49ba-802f-272c6628c6d2
489	2026-12-17 11:28:02.721+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockCount	e677907a-3f83-49bc-b820-a7626d7cef40	post	{"status": "OPEN"}	{"status": "POSTED", "changes": [{"itemId": "47c0c63f-379a-458a-9324-0795de6b5eda", "counted": 29, "expected": 28, "difference": 1, "valueCents": 2475}], "counted": 1}	::1	4cb99327-d954-4497-949d-39778307e056
491	2026-12-17 11:28:06.423+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockMovement	81f8182a-be04-49c7-8ed8-2d41fa5e2c52	adjust	\N	{"id": "81f8182a-be04-49c7-8ed8-2d41fa5e2c52", "note": "Undo E2E count", "type": "ADJUSTMENT", "jobId": null, "itemId": "47c0c63f-379a-458a-9324-0795de6b5eda", "reason": "CORRECTION", "countId": null, "quantity": "-1", "createdAt": "2026-12-17T05:58:06.421Z", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "valueCents": -2475, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	d658a5e1-f53e-4c05-b879-865ff186b75f
447	2026-12-17 11:24:36.898+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	61d4cd62-3ed9-4929-aa13-e2726a6c5c84	create	\N	{"id": "61d4cd62-3ed9-4929-aa13-e2726a6c5c84", "note": "E2E count", "parts": 12, "number": 3, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:54:36.893Z", "updatedAt": "2026-12-17T05:54:36.893Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": null}	::1	5d19fe31-de0f-4efe-9983-3e2cf0720cba
448	2026-12-17 11:24:37.081+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockCount	db485117-57e4-4277-bbd8-c943f598a5b0	create	\N	{"id": "db485117-57e4-4277-bbd8-c943f598a5b0", "note": "E2E count", "parts": 12, "number": 4, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:54:37.076Z", "updatedAt": "2026-12-17T05:54:37.076Z", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "postedById": null, "cancelledAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "cancelledById": null}	::1	12e7b350-9e78-4ec3-8625-1110b76802f1
449	2026-12-17 11:24:37.813+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	61d4cd62-3ed9-4929-aa13-e2726a6c5c84	count	[{"itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "counted": null}]	[{"itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "counted": 38}]	::1	df0724e2-a4a2-4e00-b46b-f244613d039f
450	2026-12-17 11:24:38.264+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockCount	db485117-57e4-4277-bbd8-c943f598a5b0	count	[{"itemId": "47c0c63f-379a-458a-9324-0795de6b5eda", "counted": null}]	[{"itemId": "47c0c63f-379a-458a-9324-0795de6b5eda", "counted": 30}]	::1	0fbd54cb-19b9-477b-9f39-72a54114b8f2
452	2026-12-17 11:24:40.56+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockCount	db485117-57e4-4277-bbd8-c943f598a5b0	post	{"status": "OPEN"}	{"status": "POSTED", "changes": [{"itemId": "47c0c63f-379a-458a-9324-0795de6b5eda", "counted": 30, "expected": 29, "difference": 1, "valueCents": 2475}], "counted": 1}	::1	65d6309f-ca85-42bb-800a-8e055ef44bc4
462	2026-12-17 11:25:12.843+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockMovement	4a6a62e2-2ee1-4c57-9106-2951d19694b8	adjust	\N	{"id": "4a6a62e2-2ee1-4c57-9106-2951d19694b8", "note": "Undo E2E count", "type": "ADJUSTMENT", "jobId": null, "itemId": "47c0c63f-379a-458a-9324-0795de6b5eda", "reason": "CORRECTION", "countId": null, "quantity": "-1", "createdAt": "2026-12-17T05:55:12.842Z", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "valueCents": -2475, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	8989dbf8-b3d8-4948-b71b-1ffe4e40948e
474	2026-12-17 11:27:53.034+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	f0188889-abd9-4ba0-8534-aee46f9f9d14
476	2026-12-17 11:27:53.043+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	542d629d-1dc3-47b7-81d8-a9c759428d2b
487	2026-12-17 11:28:01.594+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	d7073f6e-8dd4-4800-8bb0-66f3763a50d6	post	{"status": "OPEN"}	{"status": "POSTED", "changes": [{"itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "counted": 37, "expected": 36, "difference": 1, "valueCents": 660}], "counted": 1}	::1	94ab6d52-191d-4d32-afb5-0a6bd98ee5d7
492	2026-12-17 11:28:07.361+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	761d7098-1708-4130-bf2c-738bf3807dcd
493	2026-12-17 11:28:08.646+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	69de0683-6593-4cf9-9912-6097dd68b4d8	create	\N	{"id": "69de0683-6593-4cf9-9912-6097dd68b4d8", "note": null, "parts": 12, "number": 10, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:58:08.644Z", "updatedAt": "2026-12-17T05:58:08.644Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": null}	::1	c36516a4-68a3-4045-bcac-02bde289299b
494	2026-12-17 11:28:10.109+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	ff7bc5b7-a764-4366-ae9c-c5964af04466
451	2026-12-17 11:24:39.511+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	61d4cd62-3ed9-4929-aa13-e2726a6c5c84	post	{"status": "OPEN"}	{"status": "POSTED", "changes": [{"itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "counted": 38, "expected": 37, "difference": 1, "valueCents": 660}], "counted": 1}	::1	e70a7563-ce6c-4273-9bf7-178f3d21f3fa
454	2026-12-17 11:24:45.024+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	b8b8fe13-f780-4144-b3de-0a41958bcbde	adjust	\N	{"id": "b8b8fe13-f780-4144-b3de-0a41958bcbde", "note": "Undo E2E count", "type": "ADJUSTMENT", "jobId": null, "itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "reason": "CORRECTION", "countId": null, "quantity": "-1", "createdAt": "2026-12-17T05:54:45.022Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": -660, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	99f23efe-47cb-40c8-be9e-b1eeae30f125
455	2026-12-17 11:24:46.457+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	116f0001-791d-4e64-b054-0a9164cc0156
461	2026-12-17 11:25:12.777+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	11ec01ff-12ca-4d1d-8b83-aba449a71d7b	adjust	\N	{"id": "11ec01ff-12ca-4d1d-8b83-aba449a71d7b", "note": "Undo E2E count", "type": "ADJUSTMENT", "jobId": null, "itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "reason": "CORRECTION", "countId": null, "quantity": "-1", "createdAt": "2026-12-17T05:55:12.776Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": -660, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	f8ddc532-ec97-42a2-8912-9438eb3c6bb0
463	2026-12-17 11:25:24.846+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	e66f1167-aeb6-4845-88b5-4875f425a3c4
468	2026-12-17 11:26:41.958+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	6ebff5db-8d10-47d2-887d-45800e464c8a	cancel	{"id": "6ebff5db-8d10-47d2-887d-45800e464c8a", "note": "Screenshot check", "number": 6, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:55:25.954Z", "updatedAt": "2026-12-17T05:55:26.422Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": null}	{"id": "6ebff5db-8d10-47d2-887d-45800e464c8a", "note": "Screenshot check", "number": 6, "status": "CANCELLED", "postedAt": null, "createdAt": "2026-12-17T05:55:25.954Z", "updatedAt": "2026-12-17T05:56:41.956Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": "2026-12-17T05:56:41.955Z", "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	5e91d30f-ceb6-46ae-848c-9581113f2cb4
475	2026-12-17 11:27:53.037+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	37359ed4-26c4-4e07-aa73-afd438d3f5fa
453	2026-12-17 11:24:44.515+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockMovement	730ae950-a49c-474c-9aee-b8674db5afa8	adjust	\N	{"id": "730ae950-a49c-474c-9aee-b8674db5afa8", "note": "Undo E2E count", "type": "ADJUSTMENT", "jobId": null, "itemId": "47c0c63f-379a-458a-9324-0795de6b5eda", "reason": "CORRECTION", "countId": null, "quantity": "-1", "createdAt": "2026-12-17T05:54:44.513Z", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "valueCents": -2475, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	f964c737-e124-40e0-8a48-3d0d281d0c99
456	2026-12-17 11:24:47.807+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	c39a785f-2726-431d-885b-e5e7d7921060	create	\N	{"id": "c39a785f-2726-431d-885b-e5e7d7921060", "note": null, "parts": 12, "number": 5, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:54:47.803Z", "updatedAt": "2026-12-17T05:54:47.803Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": null}	::1	9d05e77a-610e-4f42-b8ce-4870bc086d6b
457	2026-12-17 11:24:49.279+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	dc6e2cb4-5706-4ff5-9c8d-58a4df66477f
458	2026-12-17 11:24:50.743+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	c39a785f-2726-431d-885b-e5e7d7921060	cancel	{"id": "c39a785f-2726-431d-885b-e5e7d7921060", "note": null, "number": 5, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:54:47.803Z", "updatedAt": "2026-12-17T05:54:47.803Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": null}	{"id": "c39a785f-2726-431d-885b-e5e7d7921060", "note": null, "number": 5, "status": "CANCELLED", "postedAt": null, "createdAt": "2026-12-17T05:54:47.803Z", "updatedAt": "2026-12-17T05:54:50.741Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": "2026-12-17T05:54:50.740Z", "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	5bca4ee0-bde8-4720-bcb2-1b4f340014a9
459	2026-12-17 11:25:12.645+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	a3c5bd38-d0ed-43a8-bcd5-57035e7340a3
460	2026-12-17 11:25:12.711+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	c7322338-93c6-476a-9528-21f16f7f8ccc
478	2026-12-17 11:27:56.948+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	adc989c1-8855-4239-aec6-62e8480564c8	adjust	\N	{"id": "adc989c1-8855-4239-aec6-62e8480564c8", "note": "E2E delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "62924c20-3883-466f-8f35-3994f9610a07", "reason": "RECEIVED", "countId": null, "quantity": "2", "createdAt": "2026-12-17T05:57:56.944Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": 3850, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	a2a86680-b3dd-4ff8-b0f2-8ac46ab0462d
479	2026-12-17 11:27:57.382+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	1c8fac77-4561-4c87-aef2-818e99b94847	adjust	\N	{"id": "1c8fac77-4561-4c87-aef2-818e99b94847", "note": null, "type": "ADJUSTMENT", "jobId": null, "itemId": "62924c20-3883-466f-8f35-3994f9610a07", "reason": "DAMAGED", "countId": null, "quantity": "-2", "createdAt": "2026-12-17T05:57:57.375Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": -2319, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	bcaed6d2-0957-481f-8e69-07f6706f862e
480	2026-12-17 11:27:57.601+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	d7073f6e-8dd4-4800-8bb0-66f3763a50d6	create	\N	{"id": "d7073f6e-8dd4-4800-8bb0-66f3763a50d6", "note": "E2E count", "parts": 12, "number": 8, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:57:57.593Z", "updatedAt": "2026-12-17T05:57:57.593Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": null}	::1	23312253-baae-4cf6-8f01-5c00089e287d
481	2026-12-17 11:27:57.953+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	d850ef6e-281e-4f82-ab37-3d27700128fc	adjust	\N	{"id": "d850ef6e-281e-4f82-ab37-3d27700128fc", "note": "E2E delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "1ec666f6-e8f4-44f4-8eba-6238e06e8b5b", "reason": "RECEIVED", "countId": null, "quantity": "2", "createdAt": "2026-12-17T05:57:57.949Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": 3850, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	a1e62f04-47bb-482c-98f5-58d66806bb75
484	2026-12-17 11:27:58.761+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	d7073f6e-8dd4-4800-8bb0-66f3763a50d6	count	[{"itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "counted": null}]	[{"itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "counted": 37}]	::1	7c9fb642-c053-419c-adb5-ce21120c9c20
482	2026-12-17 11:27:58.135+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockCount	e677907a-3f83-49bc-b820-a7626d7cef40	create	\N	{"id": "e677907a-3f83-49bc-b820-a7626d7cef40", "note": "E2E count", "parts": 12, "number": 9, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:57:58.125Z", "updatedAt": "2026-12-17T05:57:58.125Z", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "postedById": null, "cancelledAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "cancelledById": null}	::1	eb7ef6af-5d44-419a-b181-ac3da1855c9c
483	2026-12-17 11:27:58.759+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	36d208d0-f54a-427d-b90a-1e8e1c087f7c	adjust	\N	{"id": "36d208d0-f54a-427d-b90a-1e8e1c087f7c", "note": null, "type": "ADJUSTMENT", "jobId": null, "itemId": "1ec666f6-e8f4-44f4-8eba-6238e06e8b5b", "reason": "DAMAGED", "countId": null, "quantity": "-2", "createdAt": "2026-12-17T05:57:58.756Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": -3850, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	a03e913d-74c0-45fa-8707-c2ff0c6241b5
490	2026-12-17 11:28:06.082+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	f450881b-fe7c-4f5c-89d5-40442b1dd245	adjust	\N	{"id": "f450881b-fe7c-4f5c-89d5-40442b1dd245", "note": "Undo E2E count", "type": "ADJUSTMENT", "jobId": null, "itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "reason": "CORRECTION", "countId": null, "quantity": "-1", "createdAt": "2026-12-17T05:58:06.079Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "valueCents": -660, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	5af848bd-2a02-4712-99be-4a71c4b88126
495	2026-12-17 11:28:11.545+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	69de0683-6593-4cf9-9912-6097dd68b4d8	cancel	{"id": "69de0683-6593-4cf9-9912-6097dd68b4d8", "note": null, "number": 10, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T05:58:08.644Z", "updatedAt": "2026-12-17T05:58:08.644Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": null, "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": null}	{"id": "69de0683-6593-4cf9-9912-6097dd68b4d8", "note": null, "number": 10, "status": "CANCELLED", "postedAt": null, "createdAt": "2026-12-17T05:58:08.644Z", "updatedAt": "2026-12-17T05:58:11.544Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": "2026-12-17T05:58:11.542Z", "createdById": "560149fc-7114-4c5c-80ae-c686b0891c84", "cancelledById": "560149fc-7114-4c5c-80ae-c686b0891c84"}	::1	0f1e92d7-7fbf-4ee9-b389-71efa6fc89de
496	2026-12-17 11:49:07.712+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockCount	65c0fe93-9f70-457d-bd08-d19e69d32c7b	create	\N	{"id": "65c0fe93-9f70-457d-bd08-d19e69d32c7b", "note": null, "parts": 12, "number": 11, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T06:19:07.706Z", "updatedAt": "2026-12-17T06:19:07.706Z", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "postedById": null, "cancelledAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "cancelledById": null}	::1	34e11604-6f5f-45b4-8bfe-09e92c6b949d
497	2026-12-17 11:49:33.441+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockCount	65c0fe93-9f70-457d-bd08-d19e69d32c7b	count	[{"itemId": "6593d793-3b89-4783-96ad-061a875073f7", "counted": null}]	[{"itemId": "6593d793-3b89-4783-96ad-061a875073f7", "counted": 1}]	::1	84bf6a27-1bed-4ce2-b342-66c1900ea0fd
498	2026-12-17 11:49:47.813+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockCount	65c0fe93-9f70-457d-bd08-d19e69d32c7b	post	{"status": "OPEN"}	{"status": "POSTED", "changes": [{"itemId": "6593d793-3b89-4783-96ad-061a875073f7", "counted": 1, "expected": 7, "difference": -6, "valueCents": -131670}], "counted": 1}	::1	538624a2-9505-4d55-a0ac-a942e3898399
499	2026-12-17 12:16:33.439+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	be1e3036-089f-4476-94f3-f2edf477a968	create	\N	{"id": "be1e3036-089f-4476-94f3-f2edf477a968", "note": null, "parts": 12, "number": 12, "status": "OPEN", "postedAt": null, "createdAt": "2026-12-17T06:46:33.436Z", "updatedAt": "2026-12-17T06:46:33.436Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "postedById": null, "cancelledAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "cancelledById": null}	::1	98ba7c2a-6a37-4e51-a653-7cbd308416c5
500	2026-12-17 12:17:01.572+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	be1e3036-089f-4476-94f3-f2edf477a968	count	[{"itemId": "6593d793-3b89-4783-96ad-061a875073f7", "counted": null}]	[{"itemId": "6593d793-3b89-4783-96ad-061a875073f7", "counted": 4}]	::1	4250f31a-fba7-4b24-9292-2637c083d246
501	2026-12-17 12:17:33.546+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	be1e3036-089f-4476-94f3-f2edf477a968	count	[{"itemId": "6593d793-3b89-4783-96ad-061a875073f7", "counted": 4}]	[{"itemId": "6593d793-3b89-4783-96ad-061a875073f7", "counted": 5}]	::1	5cb05956-4743-4698-9557-df4838e67a7f
502	2026-12-17 12:17:49.09+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	be1e3036-089f-4476-94f3-f2edf477a968	count	[{"itemId": "b9a82e1c-54c1-4372-b198-4ac9da3d69b4", "counted": null}]	[{"itemId": "b9a82e1c-54c1-4372-b198-4ac9da3d69b4", "counted": 1}]	::1	53613a99-8b97-45b1-ab09-3dd3354f3048
503	2026-12-17 12:17:53.252+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	be1e3036-089f-4476-94f3-f2edf477a968	count	[{"itemId": "b9a82e1c-54c1-4372-b198-4ac9da3d69b4", "counted": 1}]	[{"itemId": "b9a82e1c-54c1-4372-b198-4ac9da3d69b4", "counted": 0}]	::1	15ed00ad-9fa8-47ab-bf13-cb488ae88173
504	2026-12-17 12:18:22.784+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	be1e3036-089f-4476-94f3-f2edf477a968	count	[{"itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "counted": null}]	[{"itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "counted": 0}]	::1	0a13da57-d685-4b72-9895-6e3557601180
505	2026-12-17 12:18:27.662+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	be1e3036-089f-4476-94f3-f2edf477a968	count	[{"itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "counted": 0}]	[{"itemId": "3cab3c07-43f3-4d7d-82d8-1ab9bdded250", "counted": 36}]	::1	70a9acac-f08b-4a48-be36-6879d284f0ce
506	2026-12-17 12:20:23.311+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockCount	be1e3036-089f-4476-94f3-f2edf477a968	post	{"status": "OPEN"}	{"status": "POSTED", "changes": [{"itemId": "b9a82e1c-54c1-4372-b198-4ac9da3d69b4", "counted": 0, "expected": -1, "difference": 1, "valueCents": 10395}], "counted": 3}	::1	d69ac297-9bdc-4064-88f4-fb56862a912d
507	2026-12-17 13:10:40.413+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	d8b176ae-995e-4b75-84df-4207e6e8a516
508	2026-12-17 13:11:02.843+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	83247f39-e0cc-417d-8ed2-59b5b2e9fbf6
509	2026-12-17 13:11:02.848+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	173043ce-f584-4707-bfa8-96c758f5082e
510	2026-12-17 13:11:33.677+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	54fe10aa-c061-4650-988d-fb8613745fb5
511	2026-12-17 13:11:33.714+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	85c1e8e2-c8ae-408c-92f8-f7d58581a711
512	2026-12-17 13:11:40.946+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	4d5ee35f-0fd5-424f-a11b-18e162559cb8
513	2026-12-17 13:11:40.974+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	ae7afd51-b4a3-4d3c-ae31-e1ac5d4815b0
514	2026-12-17 13:11:52.949+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	04db65e7-1894-4784-a6ee-6e1796a6ad3f
515	2026-12-17 13:12:23.687+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login_failed	\N	\N	::1	2ba60698-d86a-4c41-ae88-27f0dcaf04bf
516	2026-12-17 13:12:30.472+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	497483d1-6d25-4508-a9d6-07fce999ea9c
517	2026-12-17 13:19:01.352+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	0e37cf1f-8c8c-421a-8220-48c69be21a4a
518	2026-12-17 13:19:01.383+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	4c7055eb-e69c-4b39-9350-6a75e2a4ef0d
519	2026-12-17 13:19:04.12+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	14b1dfdb-3b17-4177-a322-54f7c0ed2f57
520	2026-12-17 13:19:04.12+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	5bf65cd0-85c7-4fc1-b4da-5b6dac410ce3
521	2026-12-17 13:19:12.297+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	028d305f-1515-49cb-8dd6-988d1e1fef51
522	2026-12-17 13:20:02.873+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	90967894-e127-4066-8b7b-5979f51d6d93
523	2026-12-17 13:20:02.883+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	8b9068e8-cbf0-4d0d-8724-1f75bd9ce100
524	2026-12-17 13:20:03.698+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	3cc4375d-20fe-42e9-a588-c87a00277aa9
525	2026-12-17 13:20:03.768+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	bf5c70b9-048a-4936-b111-d5d5b4b56880
526	2026-12-17 13:20:07.341+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockTransfer	0d991533-d3b6-4785-bb0d-357ad8b81ac4	create	\N	{"id": "0d991533-d3b6-4785-bb0d-357ad8b81ac4", "note": "E2E transfer", "lines": [{"itemId": "4fabb643-b011-4861-8025-9fb255d0ef3e", "quantity": "1.000", "valueCents": 41195}], "number": 1, "createdAt": "2026-12-17T07:50:07.306Z", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "toLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "fromLocationId": "2c4ea051-0eab-4189-891e-0ce4326326bb"}	::1	d258d734-7e97-49bd-a88d-d2cd4d390e23
527	2026-12-17 13:20:07.343+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockTransfer	0d991533-d3b6-4785-bb0d-357ad8b81ac4	create	\N	{"id": "0d991533-d3b6-4785-bb0d-357ad8b81ac4", "note": "E2E transfer", "lines": [{"itemId": "4fabb643-b011-4861-8025-9fb255d0ef3e", "quantity": "1.000", "valueCents": 41195}], "number": 1, "createdAt": "2026-12-17T07:50:07.306Z", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "toLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "fromLocationId": "2c4ea051-0eab-4189-891e-0ce4326326bb"}	::1	d258d734-7e97-49bd-a88d-d2cd4d390e23
528	2026-12-17 13:20:07.369+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockTransfer	73b9c2fc-dd1d-4568-bfbb-3d6c8c01c5a6	create	\N	{"id": "73b9c2fc-dd1d-4568-bfbb-3d6c8c01c5a6", "note": "E2E transfer", "lines": [{"itemId": "8b420e5f-9e27-460f-b56b-8cc4eb39ac56", "quantity": "1.000", "valueCents": 16445}], "number": 2, "createdAt": "2026-12-17T07:50:07.347Z", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "toLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "fromLocationId": "2c4ea051-0eab-4189-891e-0ce4326326bb"}	::1	11dfab0f-02c4-468e-939f-4a6166844a11
529	2026-12-17 13:20:07.372+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockTransfer	73b9c2fc-dd1d-4568-bfbb-3d6c8c01c5a6	create	\N	{"id": "73b9c2fc-dd1d-4568-bfbb-3d6c8c01c5a6", "note": "E2E transfer", "lines": [{"itemId": "8b420e5f-9e27-460f-b56b-8cc4eb39ac56", "quantity": "1.000", "valueCents": 16445}], "number": 2, "createdAt": "2026-12-17T07:50:07.347Z", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "toLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "fromLocationId": "2c4ea051-0eab-4189-891e-0ce4326326bb"}	::1	11dfab0f-02c4-468e-939f-4a6166844a11
530	2026-12-17 13:20:12.808+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockTransfer	942ca35e-eb3b-46a0-889d-bee9fc247eae	create	\N	{"id": "942ca35e-eb3b-46a0-889d-bee9fc247eae", "note": "Undo E2E transfer", "lines": [{"itemId": "8b420e5f-9e27-460f-b56b-8cc4eb39ac56", "quantity": "1.000", "valueCents": 16445}], "number": 3, "createdAt": "2026-12-17T07:50:12.798Z", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "toLocationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "fromLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	::1	65c8d96f-13fc-4de3-8f8d-f100fb6deea9
531	2026-12-17 13:20:12.81+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockTransfer	942ca35e-eb3b-46a0-889d-bee9fc247eae	create	\N	{"id": "942ca35e-eb3b-46a0-889d-bee9fc247eae", "note": "Undo E2E transfer", "lines": [{"itemId": "8b420e5f-9e27-460f-b56b-8cc4eb39ac56", "quantity": "1.000", "valueCents": 16445}], "number": 3, "createdAt": "2026-12-17T07:50:12.798Z", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "toLocationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "fromLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	::1	65c8d96f-13fc-4de3-8f8d-f100fb6deea9
532	2026-12-17 13:20:12.825+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockTransfer	767f9826-bc1b-4fec-a8b8-6860c594f57c	create	\N	{"id": "767f9826-bc1b-4fec-a8b8-6860c594f57c", "note": "Undo E2E transfer", "lines": [{"itemId": "4fabb643-b011-4861-8025-9fb255d0ef3e", "quantity": "1.000", "valueCents": 41195}], "number": 4, "createdAt": "2026-12-17T07:50:12.812Z", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "toLocationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "fromLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	::1	452cb050-133d-4682-9d20-8bea14c7d201
533	2026-12-17 13:20:12.827+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockTransfer	767f9826-bc1b-4fec-a8b8-6860c594f57c	create	\N	{"id": "767f9826-bc1b-4fec-a8b8-6860c594f57c", "note": "Undo E2E transfer", "lines": [{"itemId": "4fabb643-b011-4861-8025-9fb255d0ef3e", "quantity": "1.000", "valueCents": 41195}], "number": 4, "createdAt": "2026-12-17T07:50:12.812Z", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "toLocationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "fromLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	::1	452cb050-133d-4682-9d20-8bea14c7d201
534	2026-12-17 13:20:14.129+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	24d583c9-556c-4d18-bcd6-cd7014c4a35b
535	2026-12-17 13:20:25.099+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	69281947-d8d2-4c66-9cf0-75d4efa787b7
536	2026-12-17 13:30:18.769+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	3fde2ae5-b82d-4fd5-9a75-2defbc73b2a2
537	2026-12-17 13:30:18.786+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	73d6cdec-2fd7-4f76-8649-7b99f87351a8
538	2026-12-17 13:30:26.106+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	78fb5291-b300-49b8-82e8-7f94ac39cfce
539	2026-12-17 13:30:26.113+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	658f6885-e01b-4fd4-a3bc-148afcea0155
540	2026-12-17 13:30:33.881+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	51b9e874-3816-44de-ad3d-ce58695cb960
541	2026-12-17 13:31:12.89+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	f23a12fd-22df-407b-ac73-122fe5218637
542	2026-12-17 13:31:12.928+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	613c174d-587c-4f9a-8878-5b7d0747f742
543	2026-12-17 13:31:17.685+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	22e6ebba-21aa-4a92-828a-e0c6e9808f6a
544	2026-12-17 13:31:17.706+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	login	\N	\N	::1	00028fd6-c246-4d1d-95eb-27050f1bc33b
545	2026-12-18 11:30:34.044+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	a5b2146d-4480-4006-a217-bd2cc8311ff8
546	2026-12-18 11:31:25.621+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	09c3d873-2c5e-4201-a84d-079425474b43
547	2026-12-18 11:31:25.626+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	c8a2cddf-d672-4b87-87ca-329bbc0692d2
548	2026-12-18 11:31:33.312+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	39baccb7-8a94-44fb-8343-9eddc009f2c0
549	2026-12-18 11:31:33.321+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	675e2dfc-628d-420e-8255-154f76984aee
550	2026-12-18 11:31:34.223+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	fa903e73-5e0c-457d-9729-040cdf7182d1
551	2026-12-18 11:31:34.245+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	d95df0eb-13eb-4161-a4b0-d32f188a6fb0
552	2026-12-18 11:40:44.32+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	User	560149fc-7114-4c5c-80ae-c686b0891c84	login	\N	\N	::1	3bf397a2-1483-4cc0-b747-7f0ac1b6cdc9
553	2026-12-18 12:17:51.413+05:30	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	\N	User	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	logout	\N	\N	::1	d9266217-51c4-48f1-a9aa-2d61c1242ad7
554	2026-12-18 12:17:56.57+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	7490ae3b-18e3-441c-b238-f8a956a797e5
555	2026-12-18 12:18:51.759+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": "2c4ea051-0eab-4189-891e-0ce4326326bb"}	::1	6a4d1708-5869-425e-b7c7-9185c1c5a96b
556	2026-12-18 12:19:04.936+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": "2c4ea051-0eab-4189-891e-0ce4326326bb"}	{"activeLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	::1	7e423b49-852d-4a3b-9ded-a348048c0720
557	2026-12-18 12:19:08.579+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": "e1774a18-9527-4061-af9f-3b85bb0f0529"}	{"activeLocationId": null}	::1	74ce6e68-6914-431b-b2c0-520d9fbdcf13
558	2026-12-18 12:45:59.542+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	23ddcb36-04fa-4fd4-857e-e633a9f15c76
559	2026-12-18 12:47:25.457+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	4282292e-4a8d-431b-a302-e13cf44a5c0b
560	2026-12-18 12:47:25.486+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	Session	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	switch_location	{"activeLocationId": null}	{"activeLocationId": null}	::1	2dae34a4-098e-43be-95e2-d3c018431a82
561	2026-12-18 12:47:25.556+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	c239680b-ad5b-4db1-8e10-c18b2bc2dacc	adjust	\N	{"id": "c239680b-ad5b-4db1-8e10-c18b2bc2dacc", "note": "Supplier delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "e6164b6e-c966-4b3e-b898-f21019b6e7b6", "reason": "RECEIVED", "countId": null, "quantity": "4", "createdAt": "2026-12-18T07:17:25.543Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "transferId": null, "valueCents": 66000, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	794919d1-ac73-4cb5-a511-436796893400
562	2026-12-18 12:47:25.6+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	65a1015b-0830-4086-80f4-a74cda6c4ffb	adjust	\N	{"id": "65a1015b-0830-4086-80f4-a74cda6c4ffb", "note": "Supplier delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "21b01e72-7aa3-4139-a3c3-77fc01c2b29f", "reason": "RECEIVED", "countId": null, "quantity": "3", "createdAt": "2026-12-18T07:17:25.598Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "transferId": null, "valueCents": 58500, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	84d09356-a700-434b-8be4-a84a721d9893
563	2026-12-18 12:47:25.625+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	6f2dc00a-dba5-4cf0-869c-eafc9af5bd67	adjust	\N	{"id": "6f2dc00a-dba5-4cf0-869c-eafc9af5bd67", "note": "Supplier delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "b9a82e1c-54c1-4372-b198-4ac9da3d69b4", "reason": "RECEIVED", "countId": null, "quantity": "4", "createdAt": "2026-12-18T07:17:25.624Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "transferId": null, "valueCents": 44000, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	e42519cc-cbf4-4c25-8ab7-9bb05018c03e
564	2026-12-18 12:47:25.663+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	StockMovement	a51e7a56-fc17-4206-bc6a-cd97179bb118	adjust	\N	{"id": "a51e7a56-fc17-4206-bc6a-cd97179bb118", "note": "Supplier delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "1ec666f6-e8f4-44f4-8eba-6238e06e8b5b", "reason": "RECEIVED", "countId": null, "quantity": "12", "createdAt": "2026-12-18T07:17:25.661Z", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "transferId": null, "valueCents": 23100, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	8c6b3bda-9d73-414b-b6f7-cf672a67a481
565	2026-12-18 12:47:25.693+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockMovement	dc39bccf-2bc4-4038-906b-5db39802fced	adjust	\N	{"id": "dc39bccf-2bc4-4038-906b-5db39802fced", "note": "Supplier delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "e6164b6e-c966-4b3e-b898-f21019b6e7b6", "reason": "RECEIVED", "countId": null, "quantity": "4", "createdAt": "2026-12-18T07:17:25.691Z", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "transferId": null, "valueCents": 66000, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	6c679b0c-fda3-470c-92e2-8c6f8d4aeb6e
566	2026-12-18 12:47:25.712+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	StockMovement	60871854-0714-43af-91a0-77e94276d7eb	adjust	\N	{"id": "60871854-0714-43af-91a0-77e94276d7eb", "note": "Supplier delivery", "type": "ADJUSTMENT", "jobId": null, "itemId": "6593d793-3b89-4783-96ad-061a875073f7", "reason": "RECEIVED", "countId": null, "quantity": "3", "createdAt": "2026-12-18T07:17:25.711Z", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "transferId": null, "valueCents": 65835, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	3b6c6a5a-4881-42cd-b019-830ab66c6208
572	2026-12-18 12:47:26+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	b0051232-bca9-4031-9d77-d04e04f94a7b	create	\N	{"id": "b0051232-bca9-4031-9d77-d04e04f94a7b", "notes": null, "method": "CREDIT_CARD", "voidedAt": null, "createdAt": "2026-12-18T07:17:25.994Z", "reference": null, "updatedAt": "2026-12-18T07:17:25.994Z", "customerId": "17fdd329-8b54-42fd-8e62-2779421113f1", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "receivedAt": "2026-12-18T07:17:25.993Z", "voidReason": null, "voidedById": null, "allocations": [{"invoiceId": "d5048fe7-11c4-439d-a412-18a86ee5afca", "amountCents": 8295}], "amountCents": 8295, "recordedById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	6bed9a51-6594-4ad8-a6b3-102b782fafce
567	2026-12-18 12:47:25.83+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	96c2a377-af03-4cfc-b426-2829bc508a5b	create	\N	{"id": "96c2a377-af03-4cfc-b426-2829bc508a5b", "lines": [{"code": "CHIP-1", "quantity": "1", "description": "Rock chip repair - first chip", "lineTotalCents": 6195, "unitPriceCents": 5900}, {"code": "CHIP-ADD", "quantity": "1", "description": "Rock chip repair - each additional chip", "lineTotalCents": 2100, "unitPriceCents": 2000}], "number": 112, "status": "SCHEDULED", "poNumber": null, "taxCents": 395, "createdAt": "2026-12-18T07:17:25.780Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-18T07:17:25.780Z", "vehicleId": "2771de1d-2da4-4b0c-8dba-0cb54aa2cd7c", "customerId": "17fdd329-8b54-42fd-8e62-2779421113f1", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 8295, "cancelledAt": null, "completedAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "priceTierId": "628064ca-ebf7-4201-86c0-8d9da309fd90", "cancelReason": null, "scheduledEnd": "2026-12-14T17:30:00.000Z", "customerNotes": null, "subtotalCents": 7900, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": "2026-12-14T16:00:00.000Z", "customerGstNumber": null}	::1	46a1a554-6181-4556-8ba3-3e4e218c9404
568	2026-12-18 12:47:25.868+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	96c2a377-af03-4cfc-b426-2829bc508a5b	status	{"status": "SCHEDULED"}	{"reason": null, "status": "IN_PROGRESS"}	::1	3a7763b4-565b-4e2a-894d-30f023f82d37
569	2026-12-18 12:47:25.893+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	96c2a377-af03-4cfc-b426-2829bc508a5b	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	fa33ea54-69ad-4501-bb7f-dedb2d717e00
570	2026-12-18 12:47:25.965+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	d5048fe7-11c4-439d-a412-18a86ee5afca	create	\N	{"id": "d5048fe7-11c4-439d-a412-18a86ee5afca", "vin": "H6DXZU3V6E8Z04H93", "jobId": "96c2a377-af03-4cfc-b426-2829bc508a5b", "notes": null, "number": 62, "status": "ISSUED", "dueDate": "2026-12-18T00:00:00.000Z", "poNumber": null, "taxCents": 395, "voidedAt": null, "createdAt": "2026-12-18T07:17:25.942Z", "issueDate": "2026-12-18T00:00:00.000Z", "updatedAt": "2026-12-18T07:17:25.942Z", "billToName": "Allen Beier", "customerId": "17fdd329-8b54-42fd-8e62-2779421113f1", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 8295, "voidReason": null, "voidedById": null, "billToEmail": "allen_beier63@example.com", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "billToAddress": "8233 Miller Lodge\\nEdmonton, AB  T1K 5G4", "subtotalCents": 7900, "disclaimerText": "Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.", "amountPaidCents": 0, "businessGstNumber": "123456789 RT0001", "customerGstNumber": null, "vehicleDescription": "2024 Hyundai Elantra"}	::1	c7f7d9ea-c486-4161-9065-b9940d7a4115
571	2026-12-18 12:47:25.967+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	96c2a377-af03-4cfc-b426-2829bc508a5b	status	{"status": "COMPLETED"}	{"reason": "Invoice #62", "status": "INVOICED"}	::1	c7f7d9ea-c486-4161-9065-b9940d7a4115
581	2026-12-18 12:47:26.187+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	3a7af01d-dd10-4b50-a5f7-c0391edaba46	create	\N	{"id": "3a7af01d-dd10-4b50-a5f7-c0391edaba46", "notes": null, "method": "DEBIT", "voidedAt": null, "createdAt": "2026-12-18T07:17:26.185Z", "reference": null, "updatedAt": "2026-12-18T07:17:26.185Z", "customerId": "3bf68700-c3ea-43fb-8225-e264888d7d36", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "receivedAt": "2026-12-18T07:17:26.184Z", "voidReason": null, "voidedById": null, "allocations": [{"invoiceId": "292bcf87-d57b-415d-8f99-b942b4f1ba98", "amountCents": 80640}], "amountCents": 80640, "recordedById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	ea02f5d7-095e-4046-aa43-488d40e0e340
582	2026-12-18 12:47:26.198+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	292bcf87-d57b-415d-8f99-b942b4f1ba98	payment	{"status": "ISSUED", "amountPaidCents": 0}	{"status": "PAID", "amountPaidCents": 80640}	::1	ea02f5d7-095e-4046-aa43-488d40e0e340
583	2026-12-18 12:47:26.2+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	29f92bbf-fd8f-45bf-9b60-671d4190d48e	status	{"status": "INVOICED"}	{"reason": "Invoice #63 paid", "status": "PAID"}	::1	ea02f5d7-095e-4046-aa43-488d40e0e340
584	2026-12-18 12:47:26.235+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	6457487b-ce3b-404f-b467-4b11286cdf3f	create	\N	{"id": "6457487b-ce3b-404f-b467-4b11286cdf3f", "lines": [{"code": "WS-SENSOR", "quantity": "1", "description": "Windshield replacement - rain/light sensor", "lineTotalCents": 48998, "unitPriceCents": 46665}, {"code": "GD-WS-1001", "quantity": "1", "description": "Windshield - full-size pickup, acoustic", "lineTotalCents": 34545, "unitPriceCents": 32900}, {"code": "GD-URE-5001", "quantity": "1", "description": "Urethane adhesive kit", "lineTotalCents": 3675, "unitPriceCents": 3500}], "number": 114, "status": "SCHEDULED", "poNumber": "AVM-4471", "taxCents": 4153, "createdAt": "2026-12-18T07:17:26.230Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-18T07:17:26.230Z", "vehicleId": "22a4399b-b6d4-44da-8890-b6a05ff0c4b5", "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 87218, "cancelledAt": null, "completedAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": "2026-12-15T18:30:00.000Z", "customerNotes": null, "subtotalCents": 83065, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": "2026-12-15T17:00:00.000Z", "customerGstNumber": "856817749 RT0001"}	::1	673442eb-582d-4328-a997-dd81892ab407
585	2026-12-18 12:47:26.254+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	6457487b-ce3b-404f-b467-4b11286cdf3f	status	{"status": "SCHEDULED"}	{"reason": null, "status": "IN_PROGRESS"}	::1	8cbf60f8-749e-413f-be1e-0bd3817439cd
586	2026-12-18 12:47:26.273+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	6457487b-ce3b-404f-b467-4b11286cdf3f	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	d40b9252-7baa-4bbe-b977-9572e3379741
587	2026-12-18 12:47:26.281+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	6457487b-ce3b-404f-b467-4b11286cdf3f	stock	\N	{"status": "COMPLETED", "movements": [{"itemId": "1ec666f6-e8f4-44f4-8eba-6238e06e8b5b", "quantity": -1, "valueCents": -1925}, {"itemId": "21b01e72-7aa3-4139-a3c3-77fc01c2b29f", "quantity": -1, "valueCents": -19500}]}	::1	d40b9252-7baa-4bbe-b977-9572e3379741
573	2026-12-18 12:47:26.017+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	d5048fe7-11c4-439d-a412-18a86ee5afca	payment	{"status": "ISSUED", "amountPaidCents": 0}	{"status": "PAID", "amountPaidCents": 8295}	::1	6bed9a51-6594-4ad8-a6b3-102b782fafce
574	2026-12-18 12:47:26.021+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	96c2a377-af03-4cfc-b426-2829bc508a5b	status	{"status": "INVOICED"}	{"reason": "Invoice #62 paid", "status": "PAID"}	::1	6bed9a51-6594-4ad8-a6b3-102b782fafce
575	2026-12-18 12:47:26.069+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	29f92bbf-fd8f-45bf-9b60-671d4190d48e	create	\N	{"id": "29f92bbf-fd8f-45bf-9b60-671d4190d48e", "lines": [{"code": "WS-STD", "quantity": "1", "description": "Windshield replacement - standard", "lineTotalCents": 40845, "unitPriceCents": 38900}, {"code": "GD-WS-1005", "quantity": "1", "description": "Windshield - cargo van", "lineTotalCents": 31395, "unitPriceCents": 29900}, {"code": "GD-URE-5001", "quantity": "1", "description": "Urethane adhesive kit", "lineTotalCents": 3675, "unitPriceCents": 3500}, {"code": "GD-MLD-4001", "quantity": "1", "description": "Windshield moulding kit", "lineTotalCents": 4725, "unitPriceCents": 4500}], "number": 113, "status": "SCHEDULED", "poNumber": null, "taxCents": 3840, "createdAt": "2026-12-18T07:17:26.059Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-18T07:17:26.059Z", "vehicleId": "5455e41e-ad1a-49b0-a678-55d6cefff73d", "customerId": "3bf68700-c3ea-43fb-8225-e264888d7d36", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 80640, "cancelledAt": null, "completedAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "priceTierId": "628064ca-ebf7-4201-86c0-8d9da309fd90", "cancelReason": null, "scheduledEnd": "2026-12-14T21:30:00.000Z", "customerNotes": null, "subtotalCents": 76800, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": "2026-12-14T20:00:00.000Z", "customerGstNumber": null}	::1	2ee48a15-a37f-4fd5-8272-09f29b9a23aa
576	2026-12-18 12:47:26.098+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	29f92bbf-fd8f-45bf-9b60-671d4190d48e	status	{"status": "SCHEDULED"}	{"reason": null, "status": "IN_PROGRESS"}	::1	b133e073-12b0-4b8b-a221-6bde6f440c3c
577	2026-12-18 12:47:26.119+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	29f92bbf-fd8f-45bf-9b60-671d4190d48e	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	a3acd33f-337f-4a6c-861a-21411ceb985c
578	2026-12-18 12:47:26.132+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	29f92bbf-fd8f-45bf-9b60-671d4190d48e	stock	\N	{"status": "COMPLETED", "movements": [{"itemId": "1ec666f6-e8f4-44f4-8eba-6238e06e8b5b", "quantity": -1, "valueCents": -1925}, {"itemId": "47c0c63f-379a-458a-9324-0795de6b5eda", "quantity": -1, "valueCents": -2475}, {"itemId": "8b420e5f-9e27-460f-b56b-8cc4eb39ac56", "quantity": -1, "valueCents": -16445}]}	::1	a3acd33f-337f-4a6c-861a-21411ceb985c
579	2026-12-18 12:47:26.165+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	292bcf87-d57b-415d-8f99-b942b4f1ba98	create	\N	{"id": "292bcf87-d57b-415d-8f99-b942b4f1ba98", "vin": "S7HAX25HH373SBZGD", "jobId": "29f92bbf-fd8f-45bf-9b60-671d4190d48e", "notes": null, "number": 63, "status": "ISSUED", "dueDate": "2026-12-18T00:00:00.000Z", "poNumber": null, "taxCents": 3840, "voidedAt": null, "createdAt": "2026-12-18T07:17:26.159Z", "issueDate": "2026-12-18T00:00:00.000Z", "updatedAt": "2026-12-18T07:17:26.159Z", "billToName": "Bradford Simonis", "customerId": "3bf68700-c3ea-43fb-8225-e264888d7d36", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 80640, "voidReason": null, "voidedById": null, "billToEmail": "bradford_simonis@example.com", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "billToAddress": "225 Gardner Village\\nEdmonton, AB  T9P 1Q6", "subtotalCents": 76800, "disclaimerText": "Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.", "amountPaidCents": 0, "businessGstNumber": "123456789 RT0001", "customerGstNumber": null, "vehicleDescription": "2024 Jeep Grand Cherokee"}	::1	db8b3f5b-cbce-4c28-a230-0e3c047b4130
580	2026-12-18 12:47:26.166+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	29f92bbf-fd8f-45bf-9b60-671d4190d48e	status	{"status": "COMPLETED"}	{"reason": "Invoice #63", "status": "INVOICED"}	::1	db8b3f5b-cbce-4c28-a230-0e3c047b4130
590	2026-12-18 12:47:26.343+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	8a0089fa-bce4-4587-81a2-f5613dd32330	create	\N	{"id": "8a0089fa-bce4-4587-81a2-f5613dd32330", "lines": [{"code": "CRACK-6", "quantity": "1", "description": "Crack repair up to 6 inches", "lineTotalCents": 9345, "unitPriceCents": 8900}], "number": 115, "status": "SCHEDULED", "poNumber": null, "taxCents": 445, "createdAt": "2026-12-18T07:17:26.338Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-18T07:17:26.338Z", "vehicleId": "9c0d40a9-cef2-4dd2-b418-c4ebd926c335", "customerId": "3991d34b-6194-40f9-b9a9-a73785cc3b3c", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 9345, "cancelledAt": null, "completedAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "priceTierId": "628064ca-ebf7-4201-86c0-8d9da309fd90", "cancelReason": null, "scheduledEnd": "2026-12-16T19:30:00.000Z", "customerNotes": null, "subtotalCents": 8900, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": "2026-12-16T18:00:00.000Z", "customerGstNumber": null}	::1	f0e7b291-f6df-4b46-8013-719b0f834ca2
591	2026-12-18 12:47:26.361+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	8a0089fa-bce4-4587-81a2-f5613dd32330	status	{"status": "SCHEDULED"}	{"reason": null, "status": "IN_PROGRESS"}	::1	b1acdcbd-0e10-4a8f-89db-b141282f8cf3
592	2026-12-18 12:47:26.378+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	8a0089fa-bce4-4587-81a2-f5613dd32330	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	3afad57e-82f3-4f3d-be63-d0ed399e947d
610	2026-12-18 12:47:26.644+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Payment	de035ee4-b1c9-402f-b3ba-67cca6d7085a	create	\N	{"id": "de035ee4-b1c9-402f-b3ba-67cca6d7085a", "notes": null, "method": "E_TRANSFER", "voidedAt": null, "createdAt": "2026-12-18T07:17:26.642Z", "reference": null, "updatedAt": "2026-12-18T07:17:26.642Z", "customerId": "bc128b35-33b5-40e7-aff2-a433c3f676d9", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "receivedAt": "2026-12-18T07:17:26.641Z", "voidReason": null, "voidedById": null, "allocations": [{"invoiceId": "b6081f9d-eb46-48ef-9829-5c8168b4211c", "amountCents": 70665}], "amountCents": 70665, "recordedById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	dae88a6d-a1ec-4613-934e-7700f3720dbc
611	2026-12-18 12:47:26.65+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Invoice	b6081f9d-eb46-48ef-9829-5c8168b4211c	payment	{"status": "ISSUED", "amountPaidCents": 0}	{"status": "PAID", "amountPaidCents": 70665}	::1	dae88a6d-a1ec-4613-934e-7700f3720dbc
588	2026-12-18 12:47:26.309+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	17a45fcb-f6dc-4ef9-9263-d09d842a1782	create	\N	{"id": "17a45fcb-f6dc-4ef9-9263-d09d842a1782", "vin": "63S0YFGTCK31FHUWH", "jobId": "6457487b-ce3b-404f-b467-4b11286cdf3f", "notes": null, "number": 64, "status": "ISSUED", "dueDate": "2027-01-17T00:00:00.000Z", "poNumber": "AVM-4471", "taxCents": 4153, "voidedAt": null, "createdAt": "2026-12-18T07:17:26.304Z", "issueDate": "2026-12-18T00:00:00.000Z", "updatedAt": "2026-12-18T07:17:26.304Z", "billToName": "Aspen Valley Motors", "customerId": "95b542d3-d2bf-40a2-8e19-8de29fe63546", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 87218, "voidReason": null, "voidedById": null, "billToEmail": "ap@aspenvalleymotors.example.com", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "billToAddress": "888 Hagenes Burgs\\nEdmonton, AB  T2Z 8D4", "subtotalCents": 83065, "disclaimerText": "Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.", "amountPaidCents": 0, "businessGstNumber": "123456789 RT0001", "customerGstNumber": "856817749 RT0001", "vehicleDescription": "2023 Chevrolet Equinox"}	::1	b2e1fa2d-640d-4248-83a0-833ea3c98c1d
589	2026-12-18 12:47:26.31+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	6457487b-ce3b-404f-b467-4b11286cdf3f	status	{"status": "COMPLETED"}	{"reason": "Invoice #64", "status": "INVOICED"}	::1	b2e1fa2d-640d-4248-83a0-833ea3c98c1d
595	2026-12-18 12:47:26.422+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Payment	66ae89bc-1120-41fc-bc1c-0dfcadb7cdc6	create	\N	{"id": "66ae89bc-1120-41fc-bc1c-0dfcadb7cdc6", "notes": null, "method": "CASH", "voidedAt": null, "createdAt": "2026-12-18T07:17:26.421Z", "reference": null, "updatedAt": "2026-12-18T07:17:26.421Z", "customerId": "3991d34b-6194-40f9-b9a9-a73785cc3b3c", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "receivedAt": "2026-12-18T07:17:26.420Z", "voidReason": null, "voidedById": null, "allocations": [{"invoiceId": "28b38e3b-dc55-4893-ba15-f4a7c2bf6fed", "amountCents": 9345}], "amountCents": 9345, "recordedById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	9754fb4e-ed83-4f88-b74d-cccc856cb7f6
596	2026-12-18 12:47:26.428+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	28b38e3b-dc55-4893-ba15-f4a7c2bf6fed	payment	{"status": "ISSUED", "amountPaidCents": 0}	{"status": "PAID", "amountPaidCents": 9345}	::1	9754fb4e-ed83-4f88-b74d-cccc856cb7f6
597	2026-12-18 12:47:26.431+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	8a0089fa-bce4-4587-81a2-f5613dd32330	status	{"status": "INVOICED"}	{"reason": "Invoice #65 paid", "status": "PAID"}	::1	9754fb4e-ed83-4f88-b74d-cccc856cb7f6
598	2026-12-18 12:47:26.462+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	create	\N	{"id": "6fb0cbb3-6274-4364-9fcc-b8115eba6ee4", "lines": [{"code": "DOOR-GLASS", "quantity": "1", "description": "Door glass replacement", "lineTotalCents": 24901, "unitPriceCents": 23715}, {"code": "GD-DG-2001", "quantity": "1", "description": "Front door glass - pickup, driver side", "lineTotalCents": 19845, "unitPriceCents": 18900}], "number": 116, "status": "SCHEDULED", "poNumber": "NGM-1208", "taxCents": 2131, "createdAt": "2026-12-18T07:17:26.458Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-18T07:17:26.458Z", "vehicleId": "3a29154f-4cfc-48b8-9601-872ef0d4c701", "customerId": "01ae4087-bd50-43a9-98e8-dad55f52645b", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 44746, "cancelledAt": null, "completedAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": "2026-12-17T18:00:00.000Z", "customerNotes": null, "subtotalCents": 42615, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": "2026-12-17T16:30:00.000Z", "customerGstNumber": "574020928 RT0001"}	::1	71cdda1b-2783-4eee-a539-e6d3f3f1a883
599	2026-12-18 12:47:26.479+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	status	{"status": "SCHEDULED"}	{"reason": null, "status": "IN_PROGRESS"}	::1	18685bef-2868-4bd0-bbea-424ef0565a77
600	2026-12-18 12:47:26.496+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	1d1cf188-6bb7-4ea8-b250-74b568dac736
601	2026-12-18 12:47:26.501+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	stock	\N	{"status": "COMPLETED", "movements": [{"itemId": "b9a82e1c-54c1-4372-b198-4ac9da3d69b4", "quantity": -1, "valueCents": -11000}]}	::1	1d1cf188-6bb7-4ea8-b250-74b568dac736
602	2026-12-18 12:47:26.527+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	0ea51aa2-615f-4d52-836e-8fb0fc41225e	create	\N	{"id": "0ea51aa2-615f-4d52-836e-8fb0fc41225e", "vin": "ZWZ0VX7HFZ1WFATPN", "jobId": "6fb0cbb3-6274-4364-9fcc-b8115eba6ee4", "notes": null, "number": 66, "status": "ISSUED", "dueDate": "2027-01-17T00:00:00.000Z", "poNumber": "NGM-1208", "taxCents": 2131, "voidedAt": null, "createdAt": "2026-12-18T07:17:26.522Z", "issueDate": "2026-12-18T00:00:00.000Z", "updatedAt": "2026-12-18T07:17:26.522Z", "billToName": "Northgate Motors", "customerId": "01ae4087-bd50-43a9-98e8-dad55f52645b", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 44746, "voidReason": null, "voidedById": null, "billToEmail": "ap@northgatemotors.example.com", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "billToAddress": "71191 Amy Motorway\\nLeduc, AB  T9T 2T2", "subtotalCents": 42615, "disclaimerText": "Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.", "amountPaidCents": 0, "businessGstNumber": "123456789 RT0001", "customerGstNumber": "574020928 RT0001", "vehicleDescription": "2025 Nissan Rogue"}	::1	b856ed7b-b797-4965-8d05-dc5327db113c
603	2026-12-18 12:47:26.528+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	status	{"status": "COMPLETED"}	{"reason": "Invoice #66", "status": "INVOICED"}	::1	b856ed7b-b797-4965-8d05-dc5327db113c
612	2026-12-18 12:47:26.652+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	7c53f8ba-07a4-494e-898f-f43c00e02ad9	status	{"status": "INVOICED"}	{"reason": "Invoice #67 paid", "status": "PAID"}	::1	dae88a6d-a1ec-4613-934e-7700f3720dbc
593	2026-12-18 12:47:26.404+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Invoice	28b38e3b-dc55-4893-ba15-f4a7c2bf6fed	create	\N	{"id": "28b38e3b-dc55-4893-ba15-f4a7c2bf6fed", "vin": "1VUX6N20N8WHPN00V", "jobId": "8a0089fa-bce4-4587-81a2-f5613dd32330", "notes": null, "number": 65, "status": "ISSUED", "dueDate": "2026-12-18T00:00:00.000Z", "poNumber": null, "taxCents": 445, "voidedAt": null, "createdAt": "2026-12-18T07:17:26.400Z", "issueDate": "2026-12-18T00:00:00.000Z", "updatedAt": "2026-12-18T07:17:26.400Z", "billToName": "Doug Franecki", "customerId": "3991d34b-6194-40f9-b9a9-a73785cc3b3c", "locationId": "2c4ea051-0eab-4189-891e-0ce4326326bb", "totalCents": 9345, "voidReason": null, "voidedById": null, "billToEmail": "doug_franecki1@example.com", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "billToAddress": "537 Marks Vista\\nDevon, AB  T3N 3E3", "subtotalCents": 8900, "disclaimerText": "Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.", "amountPaidCents": 0, "businessGstNumber": "123456789 RT0001", "customerGstNumber": null, "vehicleDescription": "2014 Subaru Outback"}	::1	d04726cb-06a7-4b90-bf63-8e97aa6bf9d6
594	2026-12-18 12:47:26.405+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2c4ea051-0eab-4189-891e-0ce4326326bb	Job	8a0089fa-bce4-4587-81a2-f5613dd32330	status	{"status": "COMPLETED"}	{"reason": "Invoice #65", "status": "INVOICED"}	::1	d04726cb-06a7-4b90-bf63-8e97aa6bf9d6
604	2026-12-18 12:47:26.561+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	7c53f8ba-07a4-494e-898f-f43c00e02ad9	create	\N	{"id": "7c53f8ba-07a4-494e-898f-f43c00e02ad9", "lines": [{"code": "WS-STD", "quantity": "1", "description": "Windshield replacement - standard", "lineTotalCents": 40845, "unitPriceCents": 38900}, {"code": "GD-WS-1004", "quantity": "1", "description": "Windshield - mid-size sedan", "lineTotalCents": 26145, "unitPriceCents": 24900}, {"code": "GD-URE-5001", "quantity": "1", "description": "Urethane adhesive kit", "lineTotalCents": 3675, "unitPriceCents": 3500}], "number": 117, "status": "SCHEDULED", "poNumber": null, "taxCents": 3365, "createdAt": "2026-12-18T07:17:26.557Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-18T07:17:26.557Z", "vehicleId": "6e4fbcfa-bf8f-4739-964d-d7b0a1167b5d", "customerId": "bc128b35-33b5-40e7-aff2-a433c3f676d9", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "totalCents": 70665, "cancelledAt": null, "completedAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "priceTierId": "628064ca-ebf7-4201-86c0-8d9da309fd90", "cancelReason": null, "scheduledEnd": "2026-12-14T19:00:00.000Z", "customerNotes": null, "subtotalCents": 67300, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": "2026-12-14T17:30:00.000Z", "customerGstNumber": null}	::1	d6a477e3-b236-4063-8c0b-87bfe78e52ff
605	2026-12-18 12:47:26.579+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	7c53f8ba-07a4-494e-898f-f43c00e02ad9	status	{"status": "SCHEDULED"}	{"reason": null, "status": "IN_PROGRESS"}	::1	3cca545a-d0f7-4b1e-ac36-a3fc9d066ca1
606	2026-12-18 12:47:26.596+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	7c53f8ba-07a4-494e-898f-f43c00e02ad9	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	76be2565-1a60-4ae7-84ea-b7e321ed2fef
607	2026-12-18 12:47:26.602+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	7c53f8ba-07a4-494e-898f-f43c00e02ad9	stock	\N	{"status": "COMPLETED", "movements": [{"itemId": "1ec666f6-e8f4-44f4-8eba-6238e06e8b5b", "quantity": -1, "valueCents": -1925}, {"itemId": "e6164b6e-c966-4b3e-b898-f21019b6e7b6", "quantity": -1, "valueCents": -16500}]}	::1	76be2565-1a60-4ae7-84ea-b7e321ed2fef
608	2026-12-18 12:47:26.627+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Invoice	b6081f9d-eb46-48ef-9829-5c8168b4211c	create	\N	{"id": "b6081f9d-eb46-48ef-9829-5c8168b4211c", "vin": "BL5ADARB5JW30A6T1", "jobId": "7c53f8ba-07a4-494e-898f-f43c00e02ad9", "notes": null, "number": 67, "status": "ISSUED", "dueDate": "2026-12-18T00:00:00.000Z", "poNumber": null, "taxCents": 3365, "voidedAt": null, "createdAt": "2026-12-18T07:17:26.622Z", "issueDate": "2026-12-18T00:00:00.000Z", "updatedAt": "2026-12-18T07:17:26.622Z", "billToName": "Lynn Heller", "customerId": "bc128b35-33b5-40e7-aff2-a433c3f676d9", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "totalCents": 70665, "voidReason": null, "voidedById": null, "billToEmail": "lynn.heller@example.com", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "billToAddress": "15924 Jess Route\\nLeduc, AB  T0E 8N5", "subtotalCents": 67300, "disclaimerText": "Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.", "amountPaidCents": 0, "businessGstNumber": "123456789 RT0001", "customerGstNumber": null, "vehicleDescription": "2017 Jeep Grand Cherokee"}	::1	6d2df765-535e-43e4-872a-993dc477f494
609	2026-12-18 12:47:26.627+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	7c53f8ba-07a4-494e-898f-f43c00e02ad9	status	{"status": "COMPLETED"}	{"reason": "Invoice #67", "status": "INVOICED"}	::1	6d2df765-535e-43e4-872a-993dc477f494
619	2026-12-18 12:47:26.79+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	2cac6eaa-d694-474b-9296-3f95454871e2	create	\N	{"id": "2cac6eaa-d694-474b-9296-3f95454871e2", "lines": [{"code": "CHIP-1", "quantity": "1", "description": "Rock chip repair - first chip", "lineTotalCents": 6195, "unitPriceCents": 5900}], "number": 119, "status": "SCHEDULED", "poNumber": null, "taxCents": 295, "createdAt": "2026-12-18T07:17:26.786Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-18T07:17:26.786Z", "vehicleId": "7366ef2f-aa78-4db5-91ef-94381c86b7f7", "customerId": "a240a5ea-6d0f-4d68-ac36-58aab32f8a51", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "totalCents": 6195, "cancelledAt": null, "completedAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "priceTierId": "628064ca-ebf7-4201-86c0-8d9da309fd90", "cancelReason": null, "scheduledEnd": "2026-12-16T23:30:00.000Z", "customerNotes": null, "subtotalCents": 5900, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": "2026-12-16T22:00:00.000Z", "customerGstNumber": null}	::1	65c7c15f-1501-4f37-94dd-3f16c97c6d10
620	2026-12-18 12:47:26.808+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	2cac6eaa-d694-474b-9296-3f95454871e2	status	{"status": "SCHEDULED"}	{"reason": null, "status": "IN_PROGRESS"}	::1	35ec32fb-28eb-4ae4-8b5e-411a53d34ecc
621	2026-12-18 12:47:26.825+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	2cac6eaa-d694-474b-9296-3f95454871e2	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	afc00363-ea69-4029-9932-453691868761
613	2026-12-18 12:47:26.686+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	4bf19422-e396-49fc-9298-55e9fe1c40c8	create	\N	{"id": "4bf19422-e396-49fc-9298-55e9fe1c40c8", "lines": [{"code": "BACK-GLASS", "quantity": "1", "description": "Back glass replacement", "lineTotalCents": 42431, "unitPriceCents": 40410}, {"code": "GD-BG-3001", "quantity": "1", "description": "Back glass - pickup, sliding, heated", "lineTotalCents": 41895, "unitPriceCents": 39900}], "number": 118, "status": "SCHEDULED", "poNumber": "BR-889", "taxCents": 4016, "createdAt": "2026-12-18T07:17:26.681Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-18T07:17:26.681Z", "vehicleId": "8a03c898-7ca1-481e-9d87-0c9c61054b6f", "customerId": "46501b42-ad61-4b94-859d-8560bc67162d", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "totalCents": 84326, "cancelledAt": null, "completedAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "priceTierId": "617a5ded-b055-4994-9a7e-00731b4b271f", "cancelReason": null, "scheduledEnd": "2026-12-15T22:30:00.000Z", "customerNotes": null, "subtotalCents": 80310, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": "2026-12-15T21:00:00.000Z", "customerGstNumber": "525803213 RT0001"}	::1	b83c274f-6dad-4810-b177-404b5cd11cf9
614	2026-12-18 12:47:26.708+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	4bf19422-e396-49fc-9298-55e9fe1c40c8	status	{"status": "SCHEDULED"}	{"reason": null, "status": "IN_PROGRESS"}	::1	1887bab3-01be-473e-9d7e-d5ff347063aa
615	2026-12-18 12:47:26.727+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	4bf19422-e396-49fc-9298-55e9fe1c40c8	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	9dd6e519-98b2-40c2-9bab-ad2eefc4c2ef
616	2026-12-18 12:47:26.732+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	4bf19422-e396-49fc-9298-55e9fe1c40c8	stock	\N	{"status": "COMPLETED", "movements": [{"itemId": "6593d793-3b89-4783-96ad-061a875073f7", "quantity": -1, "valueCents": -21945}]}	::1	9dd6e519-98b2-40c2-9bab-ad2eefc4c2ef
617	2026-12-18 12:47:26.758+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Invoice	b22e273a-c9ed-4262-b707-ddadef104c1d	create	\N	{"id": "b22e273a-c9ed-4262-b707-ddadef104c1d", "vin": "NR26GFT73JUJHCAT1", "jobId": "4bf19422-e396-49fc-9298-55e9fe1c40c8", "notes": null, "number": 68, "status": "ISSUED", "dueDate": "2027-01-17T00:00:00.000Z", "poNumber": "BR-889", "taxCents": 4016, "voidedAt": null, "createdAt": "2026-12-18T07:17:26.753Z", "issueDate": "2026-12-18T00:00:00.000Z", "updatedAt": "2026-12-18T07:17:26.753Z", "billToName": "Badlands Rentals", "customerId": "46501b42-ad61-4b94-859d-8560bc67162d", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "totalCents": 84326, "voidReason": null, "voidedById": null, "billToEmail": "ap@badlandsrentals.example.com", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "billToAddress": "327 Koby Bypass\\nEdmonton, AB  T2T 6P2", "subtotalCents": 80310, "disclaimerText": "Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.", "amountPaidCents": 0, "businessGstNumber": "123456789 RT0001", "customerGstNumber": "525803213 RT0001", "vehicleDescription": "2024 Toyota Highlander"}	::1	8e345bb5-f329-46f8-95a9-738189239923
618	2026-12-18 12:47:26.759+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	4bf19422-e396-49fc-9298-55e9fe1c40c8	status	{"status": "COMPLETED"}	{"reason": "Invoice #68", "status": "INVOICED"}	::1	8e345bb5-f329-46f8-95a9-738189239923
624	2026-12-18 12:47:26.867+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Payment	07627fd6-1529-460e-bd54-29c40532535d	create	\N	{"id": "07627fd6-1529-460e-bd54-29c40532535d", "notes": null, "method": "CASH", "voidedAt": null, "createdAt": "2026-12-18T07:17:26.866Z", "reference": null, "updatedAt": "2026-12-18T07:17:26.866Z", "customerId": "a240a5ea-6d0f-4d68-ac36-58aab32f8a51", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "receivedAt": "2026-12-18T07:17:26.865Z", "voidReason": null, "voidedById": null, "allocations": [{"invoiceId": "f573fc9c-64a3-4d07-bd64-db5837d85712", "amountCents": 6195}], "amountCents": 6195, "recordedById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6"}	::1	faae752b-8749-419f-b78f-eb9deb46d430
625	2026-12-18 12:47:26.872+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Invoice	f573fc9c-64a3-4d07-bd64-db5837d85712	payment	{"status": "ISSUED", "amountPaidCents": 0}	{"status": "PAID", "amountPaidCents": 6195}	::1	faae752b-8749-419f-b78f-eb9deb46d430
626	2026-12-18 12:47:26.875+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	2cac6eaa-d694-474b-9296-3f95454871e2	status	{"status": "INVOICED"}	{"reason": "Invoice #69 paid", "status": "PAID"}	::1	faae752b-8749-419f-b78f-eb9deb46d430
627	2026-12-18 12:47:26.907+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	357f71f5-6708-4f75-a28b-b1e871e887d9	create	\N	{"id": "357f71f5-6708-4f75-a28b-b1e871e887d9", "lines": [{"code": "HEAVY-WS", "quantity": "1", "description": "Heavy equipment windshield install", "lineTotalCents": 57923, "unitPriceCents": 55165}], "number": 120, "status": "SCHEDULED", "poNumber": "RTC-5520", "taxCents": 2758, "createdAt": "2026-12-18T07:17:26.903Z", "deletedAt": null, "isDropOff": false, "legacyRef": null, "startedAt": null, "updatedAt": "2026-12-18T07:17:26.903Z", "vehicleId": "d865da7c-9b0d-491f-a9be-b81337054190", "customerId": "9777f9c8-23f4-4704-ab43-448f68b66477", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "totalCents": 57923, "cancelledAt": null, "completedAt": null, "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "priceTierId": "84f3a70e-fba4-4534-b071-61aa1dcb2cf6", "cancelReason": null, "scheduledEnd": "2026-12-17T17:00:00.000Z", "customerNotes": null, "subtotalCents": 55165, "assignedUserId": null, "quoteExpiresAt": null, "scheduledStart": "2026-12-17T15:30:00.000Z", "customerGstNumber": "554170656 RT0001"}	::1	71a3fbe6-1920-4890-8e4d-1c96d46dcc37
628	2026-12-18 12:47:26.927+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	357f71f5-6708-4f75-a28b-b1e871e887d9	status	{"status": "SCHEDULED"}	{"reason": null, "status": "IN_PROGRESS"}	::1	76b8928e-0196-4637-b27c-670ec2bf3330
629	2026-12-18 12:47:26.944+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	357f71f5-6708-4f75-a28b-b1e871e887d9	status	{"status": "IN_PROGRESS"}	{"reason": null, "status": "COMPLETED"}	::1	429cb8e3-00f5-4135-a237-781e5671fa36
622	2026-12-18 12:47:26.85+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Invoice	f573fc9c-64a3-4d07-bd64-db5837d85712	create	\N	{"id": "f573fc9c-64a3-4d07-bd64-db5837d85712", "vin": "JGTB1XJ066LRZC1X0", "jobId": "2cac6eaa-d694-474b-9296-3f95454871e2", "notes": null, "number": 69, "status": "ISSUED", "dueDate": "2026-12-18T00:00:00.000Z", "poNumber": null, "taxCents": 295, "voidedAt": null, "createdAt": "2026-12-18T07:17:26.847Z", "issueDate": "2026-12-18T00:00:00.000Z", "updatedAt": "2026-12-18T07:17:26.847Z", "billToName": "Saul Harris", "customerId": "a240a5ea-6d0f-4d68-ac36-58aab32f8a51", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "totalCents": 6195, "voidReason": null, "voidedById": null, "billToEmail": "saul.harris@example.com", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "billToAddress": "5359 Remington Hills\\nNisku, AB  T9S 1T6", "subtotalCents": 5900, "disclaimerText": "Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.", "amountPaidCents": 0, "businessGstNumber": "123456789 RT0001", "customerGstNumber": null, "vehicleDescription": "2017 Jeep Grand Cherokee"}	::1	9c01f1a2-650e-4910-bb06-46a85e47a49d
623	2026-12-18 12:47:26.851+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	2cac6eaa-d694-474b-9296-3f95454871e2	status	{"status": "COMPLETED"}	{"reason": "Invoice #69", "status": "INVOICED"}	::1	9c01f1a2-650e-4910-bb06-46a85e47a49d
630	2026-12-18 12:47:26.971+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Invoice	11897bcc-6346-4b79-8e17-022e31859499	create	\N	{"id": "11897bcc-6346-4b79-8e17-022e31859499", "vin": "WP8NZ8SE45TSMEAEV", "jobId": "357f71f5-6708-4f75-a28b-b1e871e887d9", "notes": null, "number": 70, "status": "ISSUED", "dueDate": "2027-01-17T00:00:00.000Z", "poNumber": "RTC-5520", "taxCents": 2758, "voidedAt": null, "createdAt": "2026-12-18T07:17:26.967Z", "issueDate": "2026-12-18T00:00:00.000Z", "updatedAt": "2026-12-18T07:17:26.967Z", "billToName": "Riverbend Truck Centre", "customerId": "9777f9c8-23f4-4704-ab43-448f68b66477", "locationId": "e1774a18-9527-4061-af9f-3b85bb0f0529", "totalCents": 57923, "voidReason": null, "voidedById": null, "billToEmail": "ap@riverbendtruckcentre.example.com", "createdById": "a82c38c1-033f-4a8e-8c45-b4d21032c3e6", "billToAddress": "6915 O'Conner Ways\\nEdmonton, AB  T5P 2R8", "subtotalCents": 55165, "disclaimerText": "Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.", "amountPaidCents": 0, "businessGstNumber": "123456789 RT0001", "customerGstNumber": "554170656 RT0001", "vehicleDescription": "2022 Honda Civic"}	::1	b496e392-fd34-4e35-b848-0d40fc645fa5
631	2026-12-18 12:47:26.972+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	e1774a18-9527-4061-af9f-3b85bb0f0529	Job	357f71f5-6708-4f75-a28b-b1e871e887d9	status	{"status": "COMPLETED"}	{"reason": "Invoice #70", "status": "INVOICED"}	::1	b496e392-fd34-4e35-b848-0d40fc645fa5
632	2026-12-18 12:48:48.837+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	User	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	login	\N	\N	::1	7b1aeb57-850e-4f99-ae19-debe2ff02fd5
\.


--
-- Data for Name: business_settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.business_settings (id, legal_name, display_name, gst_number, phone, email, address_line1, address_line2, city, province, postal_code, currency, timezone, default_payment_terms_days, default_disclaimer_id, updated_at) FROM stdin;
1	Perfect Auto Glass Ltd.	Perfect Auto Glass	123456789 RT0001	780-555-0142	office@example.com	1001 Example Ave	\N	Nisku	AB	T9E 0A1	CAD	America/Edmonton	30	399f94e8-af8d-4f7a-93d4-a742b1e39a61	2026-12-02 13:01:13.082+05:30
\.


--
-- Data for Name: catalog_item_prices; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.catalog_item_prices (item_id, price_tier_id, price_cents) FROM stdin;
94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	33065
94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	617a5ded-b055-4994-9a7e-00731b4b271f	35010
db1bdab1-bdbc-4bcd-97a7-4d671106055f	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	76415
db1bdab1-bdbc-4bcd-97a7-4d671106055f	617a5ded-b055-4994-9a7e-00731b4b271f	80910
0171402d-f44b-4431-bcd2-894ecd321f23	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	46665
0171402d-f44b-4431-bcd2-894ecd321f23	617a5ded-b055-4994-9a7e-00731b4b271f	49410
cdc3ddb9-fde7-419a-b6ef-de324763eec7	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	5015
cdc3ddb9-fde7-419a-b6ef-de324763eec7	617a5ded-b055-4994-9a7e-00731b4b271f	5310
28343583-7ddb-4a51-b04a-4579e1e8033a	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	1700
28343583-7ddb-4a51-b04a-4579e1e8033a	617a5ded-b055-4994-9a7e-00731b4b271f	1800
1aee4410-7dd5-47c8-b5b3-31abedc981d6	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	7565
1aee4410-7dd5-47c8-b5b3-31abedc981d6	617a5ded-b055-4994-9a7e-00731b4b271f	8010
a264d12e-e0dc-4004-8dbd-456a602a7afc	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	25415
a264d12e-e0dc-4004-8dbd-456a602a7afc	617a5ded-b055-4994-9a7e-00731b4b271f	26910
cb423a4c-1cfd-4062-96eb-387bcdd5802b	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	16915
cb423a4c-1cfd-4062-96eb-387bcdd5802b	617a5ded-b055-4994-9a7e-00731b4b271f	17910
88d6cce6-8cf0-4d31-b888-c6fce7ffda6e	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	23715
88d6cce6-8cf0-4d31-b888-c6fce7ffda6e	617a5ded-b055-4994-9a7e-00731b4b271f	25110
1e3d2447-4eb6-4065-9086-3a32a6e01e82	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	38165
1e3d2447-4eb6-4065-9086-3a32a6e01e82	617a5ded-b055-4994-9a7e-00731b4b271f	40410
2de409b5-1312-4d5f-8b06-387ecb6da574	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	21165
2de409b5-1312-4d5f-8b06-387ecb6da574	617a5ded-b055-4994-9a7e-00731b4b271f	22410
ad0afaaa-b7c7-4ac3-b9f8-29c69a7b156c	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	44965
ad0afaaa-b7c7-4ac3-b9f8-29c69a7b156c	617a5ded-b055-4994-9a7e-00731b4b271f	47610
84e2b2dd-38bc-42c4-9e9b-cbfd8fcb002f	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	8415
84e2b2dd-38bc-42c4-9e9b-cbfd8fcb002f	617a5ded-b055-4994-9a7e-00731b4b271f	8910
273fcb54-3b26-4bb7-96f9-43a0954ebcb4	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	55165
273fcb54-3b26-4bb7-96f9-43a0954ebcb4	617a5ded-b055-4994-9a7e-00731b4b271f	58410
7336a960-a534-45c8-8cf2-34f577020754	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	101915
7336a960-a534-45c8-8cf2-34f577020754	617a5ded-b055-4994-9a7e-00731b4b271f	107910
45092bc2-e1ac-41d6-8985-e8105bbf85e6	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	4165
45092bc2-e1ac-41d6-8985-e8105bbf85e6	617a5ded-b055-4994-9a7e-00731b4b271f	4410
475dd982-73d6-4326-a591-42e3a9e6c178	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	6715
475dd982-73d6-4326-a591-42e3a9e6c178	617a5ded-b055-4994-9a7e-00731b4b271f	7110
cd276951-ca34-4852-9197-6c06981a9bab	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	5865
cd276951-ca34-4852-9197-6c06981a9bab	617a5ded-b055-4994-9a7e-00731b4b271f	6210
3a86d36f-5359-4821-8f57-df405517db72	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	5015
3a86d36f-5359-4821-8f57-df405517db72	617a5ded-b055-4994-9a7e-00731b4b271f	5310
25100e5c-9114-427e-94df-9b475965bc52	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	1275
25100e5c-9114-427e-94df-9b475965bc52	617a5ded-b055-4994-9a7e-00731b4b271f	1350
\.


--
-- Data for Name: catalog_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.catalog_items (id, kind, code, name, description, unit, default_price_cents, taxable, track_inventory, disclaimer_id, is_active, created_at, updated_at, deleted_at) FROM stdin;
94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	\N	each	38900	t	f	399f94e8-af8d-4f7a-93d4-a742b1e39a61	t	2026-12-02 13:01:13.704+05:30	2026-12-02 13:01:13.704+05:30	\N
db1bdab1-bdbc-4bcd-97a7-4d671106055f	SERVICE	WS-HUD	Windshield replacement - heads-up display	\N	each	89900	t	f	399f94e8-af8d-4f7a-93d4-a742b1e39a61	t	2026-12-02 13:01:13.713+05:30	2026-12-02 13:01:13.713+05:30	\N
0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	\N	each	54900	t	f	399f94e8-af8d-4f7a-93d4-a742b1e39a61	t	2026-12-02 13:01:13.715+05:30	2026-12-02 13:01:13.715+05:30	\N
cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	\N	each	5900	t	f	399f94e8-af8d-4f7a-93d4-a742b1e39a61	t	2026-12-02 13:01:13.717+05:30	2026-12-02 13:01:13.717+05:30	\N
28343583-7ddb-4a51-b04a-4579e1e8033a	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	\N	each	2000	t	f	399f94e8-af8d-4f7a-93d4-a742b1e39a61	t	2026-12-02 13:01:13.719+05:30	2026-12-02 13:01:13.719+05:30	\N
1aee4410-7dd5-47c8-b5b3-31abedc981d6	SERVICE	CRACK-6	Crack repair up to 6 inches	\N	each	8900	t	f	\N	t	2026-12-02 13:01:13.72+05:30	2026-12-02 13:01:13.72+05:30	\N
a264d12e-e0dc-4004-8dbd-456a602a7afc	SERVICE	ADAS-STATIC	Forward camera calibration - static	\N	each	29900	t	f	\N	t	2026-12-02 13:01:13.722+05:30	2026-12-02 13:01:13.722+05:30	\N
cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	\N	each	19900	t	f	\N	t	2026-12-02 13:01:13.723+05:30	2026-12-02 13:01:13.723+05:30	\N
88d6cce6-8cf0-4d31-b888-c6fce7ffda6e	SERVICE	DOOR-GLASS	Door glass replacement	\N	each	27900	t	f	\N	t	2026-12-02 13:01:13.726+05:30	2026-12-02 13:01:13.726+05:30	\N
1e3d2447-4eb6-4065-9086-3a32a6e01e82	SERVICE	BACK-GLASS	Back glass replacement	\N	each	44900	t	f	\N	t	2026-12-02 13:01:13.728+05:30	2026-12-02 13:01:13.728+05:30	\N
2de409b5-1312-4d5f-8b06-387ecb6da574	SERVICE	QTR-GLASS	Quarter glass replacement	\N	each	24900	t	f	\N	t	2026-12-02 13:01:13.73+05:30	2026-12-02 13:01:13.73+05:30	\N
ad0afaaa-b7c7-4ac3-b9f8-29c69a7b156c	SERVICE	SUNROOF	Sunroof glass replacement	\N	each	52900	t	f	\N	t	2026-12-02 13:01:13.731+05:30	2026-12-02 13:01:13.731+05:30	\N
84e2b2dd-38bc-42c4-9e9b-cbfd8fcb002f	SERVICE	MIRROR	Side mirror glass replacement	\N	each	9900	t	f	\N	t	2026-12-02 13:01:13.733+05:30	2026-12-02 13:01:13.733+05:30	\N
273fcb54-3b26-4bb7-96f9-43a0954ebcb4	SERVICE	HEAVY-WS	Heavy equipment windshield install	\N	each	64900	t	f	\N	t	2026-12-02 13:01:13.734+05:30	2026-12-02 13:01:13.734+05:30	\N
7336a960-a534-45c8-8cf2-34f577020754	SERVICE	RV-WS	RV windshield install	\N	each	119900	t	f	\N	t	2026-12-02 13:01:13.736+05:30	2026-12-02 13:01:13.736+05:30	\N
45092bc2-e1ac-41d6-8985-e8105bbf85e6	SERVICE	CLEANUP	Broken glass cleanup and vacuum	\N	each	4900	t	f	\N	t	2026-12-02 13:01:13.737+05:30	2026-12-02 13:01:13.737+05:30	\N
475dd982-73d6-4326-a591-42e3a9e6c178	SERVICE	LEAK-TEST	Leak test and reseal	\N	each	7900	t	f	\N	t	2026-12-02 13:01:13.739+05:30	2026-12-02 13:01:13.739+05:30	\N
cd276951-ca34-4852-9197-6c06981a9bab	SERVICE	MOULDING	Moulding replacement	\N	each	6900	t	f	\N	t	2026-12-02 13:01:13.74+05:30	2026-12-02 13:01:13.74+05:30	\N
3a86d36f-5359-4821-8f57-df405517db72	SERVICE	RUST-TREAT	Pinch weld rust treatment	\N	each	5900	t	f	\N	t	2026-12-02 13:01:13.742+05:30	2026-12-02 13:01:13.742+05:30	\N
25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	\N	each	1500	t	f	\N	t	2026-12-02 13:01:13.744+05:30	2026-12-02 13:01:13.744+05:30	\N
21b01e72-7aa3-4139-a3c3-77fc01c2b29f	PART	GD-WS-1001	Windshield - full-size pickup, acoustic	\N	each	32900	t	t	\N	t	2026-12-02 13:01:13.747+05:30	2026-12-02 13:01:13.747+05:30	\N
ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	\N	each	41900	t	t	\N	t	2026-12-02 13:01:13.749+05:30	2026-12-02 13:01:13.749+05:30	\N
a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	\N	each	37900	t	t	\N	t	2026-12-02 13:01:13.75+05:30	2026-12-02 13:01:13.75+05:30	\N
e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	\N	each	24900	t	t	\N	t	2026-12-02 13:01:13.751+05:30	2026-12-02 13:01:13.751+05:30	\N
8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	\N	each	29900	t	t	\N	t	2026-12-02 13:01:13.752+05:30	2026-12-02 13:01:13.752+05:30	\N
4fabb643-b011-4861-8025-9fb255d0ef3e	PART	GD-WS-1006	Windshield - heads-up display, acoustic	\N	each	74900	t	t	\N	t	2026-12-02 13:01:13.752+05:30	2026-12-02 13:01:13.752+05:30	\N
b9a82e1c-54c1-4372-b198-4ac9da3d69b4	PART	GD-DG-2001	Front door glass - pickup, driver side	\N	each	18900	t	t	\N	t	2026-12-02 13:01:13.757+05:30	2026-12-02 13:01:13.757+05:30	\N
6593d793-3b89-4783-96ad-061a875073f7	PART	GD-BG-3001	Back glass - pickup, sliding, heated	\N	each	39900	t	t	\N	t	2026-12-02 13:01:13.758+05:30	2026-12-02 13:01:13.758+05:30	\N
47c0c63f-379a-458a-9324-0795de6b5eda	PART	GD-MLD-4001	Windshield moulding kit	\N	each	4500	t	t	\N	t	2026-12-02 13:01:13.759+05:30	2026-12-02 13:01:13.759+05:30	\N
1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	\N	each	3500	t	t	\N	t	2026-12-02 13:01:13.76+05:30	2026-12-02 13:01:13.76+05:30	\N
3cab3c07-43f3-4d7d-82d8-1ab9bdded250	PART	GD-CLIP-6001	Retainer clip set	\N	each	1200	t	t	\N	t	2026-12-02 13:01:13.76+05:30	2026-12-02 13:01:13.76+05:30	\N
62924c20-3883-466f-8f35-3994f9610a07	PART	GD-PRM-7001	Glass primer	\N	each	1800	t	t	\N	t	2026-12-02 13:01:13.761+05:30	2026-12-02 13:01:13.761+05:30	\N
\.


--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.customers (id, type, company_name, first_name, last_name, display_name, email, phone, alt_phone, address_line1, address_line2, city, province, postal_code, gst_number, tax_exempt, tax_exempt_reason, price_tier_id, payment_terms_days, po_required, notes, legacy_ref, created_at, updated_at, deleted_at) FROM stdin;
00de9948-6706-40c6-9757-5c78160d6f64	RETAIL	\N	Godfrey	Bruen	Godfrey Bruen	godfrey.bruen28@example.com	780-555-7012	\N	7368 Era Via	\N	Beaumont	AB	T9T 1B8	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.764+05:30	2026-12-02 13:01:13.764+05:30	\N
17fdd329-8b54-42fd-8e62-2779421113f1	RETAIL	\N	Allen	Beier	Allen Beier	allen_beier63@example.com	780-555-1159	\N	8233 Miller Lodge	\N	Edmonton	AB	T1K 5G4	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.768+05:30	2026-12-02 13:01:13.768+05:30	\N
4d11988b-ba42-4c7b-bf84-5c1608e4b547	RETAIL	\N	Frank	Schaden	Frank Schaden	frank_schaden@example.com	780-555-8641	\N	8911 Hintz-Luettgen Haven	\N	Beaumont	AB	T8B 0U5	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.769+05:30	2026-12-02 13:01:13.769+05:30	\N
3bf68700-c3ea-43fb-8225-e264888d7d36	RETAIL	\N	Bradford	Simonis	Bradford Simonis	bradford_simonis@example.com	780-555-1075	\N	225 Gardner Village	\N	Edmonton	AB	T9P 1Q6	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.77+05:30	2026-12-02 13:01:13.77+05:30	\N
4ee85f56-19b8-47e0-8a54-abfa2a8386d8	RETAIL	\N	Felicita	Gislason	Felicita Gislason	felicita.gislason76@example.com	780-555-5393	\N	2710 Leannon Courts	\N	Edmonton	AB	T4L 2B2	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.771+05:30	2026-12-02 13:01:13.771+05:30	\N
cc2cd27f-9187-45a7-bfd3-ad1bef5283ba	RETAIL	\N	Carlo	Labadie	Carlo Labadie	carlo.labadie90@example.com	780-555-4091	\N	573 Dare Fords	\N	Beaumont	AB	T8C 6Q8	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.772+05:30	2026-12-02 13:01:13.772+05:30	\N
bc128b35-33b5-40e7-aff2-a433c3f676d9	RETAIL	\N	Lynn	Heller	Lynn Heller	lynn.heller@example.com	780-555-8326	\N	15924 Jess Route	\N	Leduc	AB	T0E 8N5	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.773+05:30	2026-12-02 13:01:13.773+05:30	\N
5b81d201-be09-49d7-97a9-fdd676ee61bf	RETAIL	\N	Justina	Hoppe	Justina Hoppe	justina.hoppe@example.com	780-555-5213	\N	7455 Heller Bypass	\N	Devon	AB	T4E 6P3	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.775+05:30	2026-12-02 13:01:13.775+05:30	\N
3991d34b-6194-40f9-b9a9-a73785cc3b3c	RETAIL	\N	Doug	Franecki	Doug Franecki	doug_franecki1@example.com	780-555-0750	\N	537 Marks Vista	\N	Devon	AB	T3N 3E3	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.776+05:30	2026-12-02 13:01:13.776+05:30	\N
834f964f-da5a-4c6f-b02d-e732da805f77	RETAIL	\N	Maryjane	Rogahn	Maryjane Rogahn	maryjane.rogahn@example.com	780-555-0521	\N	2382 Lockman Hill	\N	Beaumont	AB	T0W 9G3	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.777+05:30	2026-12-02 13:01:13.777+05:30	\N
74c62ea8-c9d0-49ae-b612-0229d337b476	RETAIL	\N	Raegan	Purdy	Raegan Purdy	raegan_purdy@example.com	780-555-9023	\N	97997 Mitchell-Nolan Fields	\N	Beaumont	AB	T9M 4N9	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.778+05:30	2026-12-02 13:01:13.778+05:30	\N
473d4517-86b8-4fe5-8235-fad0ba05987b	RETAIL	\N	Earnest	Brakus	Earnest Brakus	earnest.brakus@example.com	780-555-6834	\N	349 Carolyn Fork	\N	Devon	AB	T5T 4P1	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.779+05:30	2026-12-02 13:01:13.779+05:30	\N
8a3fc0e7-50de-4495-a255-bfae92bf81be	RETAIL	\N	Stuart	Schamberger	Stuart Schamberger	stuart_schamberger@example.com	780-555-8277	\N	10276 Hudson Junctions	\N	Edmonton	AB	T1L 3P5	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.78+05:30	2026-12-02 13:01:13.78+05:30	\N
5bc7b2de-60db-400e-af5f-0d03848a47b6	RETAIL	\N	Erling	Cassin	Erling Cassin	erling_cassin@example.com	780-555-3467	\N	839 Arvilla Meadow	\N	Devon	AB	T5M 9T7	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.781+05:30	2026-12-02 13:01:13.781+05:30	\N
df9016b1-7b74-4a4a-a540-42cbbc3e2264	RETAIL	\N	Leone	Hettinger	Leone Hettinger	leone_hettinger@example.com	780-555-0297	\N	252 Konopelski Divide	\N	Leduc	AB	T5N 7J4	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.782+05:30	2026-12-02 13:01:13.782+05:30	\N
140ea1dd-2c8f-4d87-87b0-be42b5c0ac7a	RETAIL	\N	Kelton	Wiegand	Kelton Wiegand	kelton_wiegand61@example.com	780-555-8790	\N	3754 Wilkinson Mews	\N	Nisku	AB	T6T 4V1	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.783+05:30	2026-12-02 13:01:13.783+05:30	\N
9bc66444-d6dc-44ad-9fda-42a0965a4438	RETAIL	\N	Brenden	Oberbrunner	Brenden Oberbrunner	brenden.oberbrunner@example.com	780-555-2075	\N	5868 Sipes-Huels Neck	\N	Edmonton	AB	T2S 9V6	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.784+05:30	2026-12-02 13:01:13.784+05:30	\N
a240a5ea-6d0f-4d68-ac36-58aab32f8a51	RETAIL	\N	Saul	Harris	Saul Harris	saul.harris@example.com	780-555-4990	\N	5359 Remington Hills	\N	Nisku	AB	T9S 1T6	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.785+05:30	2026-12-02 13:01:13.785+05:30	\N
fcdc71de-ed25-4dc3-8a0f-3b7e728115a6	RETAIL	\N	Lauriane	Hoeger	Lauriane Hoeger	lauriane_hoeger95@example.com	780-555-2470	\N	9804 Olson Crest	\N	Nisku	AB	T2X 6X7	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.786+05:30	2026-12-02 13:01:13.786+05:30	\N
4ca43d02-080c-48db-bf17-0364e0499124	RETAIL	\N	Kane	Cronin	Kane Cronin	kane.cronin@example.com	780-555-4524	\N	20713 Crystel Mission	\N	Nisku	AB	T7J 0G1	\N	f	\N	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	f	\N	\N	2026-12-02 13:01:13.787+05:30	2026-12-02 13:01:13.787+05:30	\N
01ae4087-bd50-43a9-98e8-dad55f52645b	BUSINESS	Northgate Motors	Maurice	Barrows	Northgate Motors	ap@northgatemotors.example.com	780-555-4150	\N	71191 Amy Motorway	\N	Leduc	AB	T9T 2T2	574020928 RT0001	f	\N	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	30	t	\N	\N	2026-12-02 13:01:13.788+05:30	2026-12-02 13:01:13.788+05:30	\N
a2b6084b-7f96-4d34-9507-5a724d21c281	BUSINESS	Prairie Ridge Auto Sales	Georgiana	Schmitt	Prairie Ridge Auto Sales	ap@prairieridgeautosales.example.com	780-555-7886	\N	346 Dina Ridge	\N	Edmonton	AB	T9G 3P9	568603417 RT0001	f	\N	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	30	f	\N	\N	2026-12-02 13:01:13.789+05:30	2026-12-02 13:01:13.789+05:30	\N
9777f9c8-23f4-4704-ab43-448f68b66477	BUSINESS	Riverbend Truck Centre	Justen	Witting	Riverbend Truck Centre	ap@riverbendtruckcentre.example.com	780-555-1572	\N	6915 O'Conner Ways	\N	Edmonton	AB	T5P 2R8	554170656 RT0001	f	\N	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	30	t	\N	\N	2026-12-02 13:01:13.794+05:30	2026-12-02 13:01:13.794+05:30	\N
4be877ef-72b4-4edb-a117-772de62348eb	BUSINESS	Westfield Chrysler Dealer	Aliya	Cronin	Westfield Chrysler Dealer	ap@westfieldchryslerdealer.example.com	780-555-4058	\N	934 Sallie Green	\N	Leduc	AB	T6T 9Y5	515144105 RT0001	f	\N	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	30	f	\N	\N	2026-12-02 13:01:13.797+05:30	2026-12-02 13:01:13.797+05:30	\N
95b542d3-d2bf-40a2-8e19-8de29fe63546	BUSINESS	Aspen Valley Motors	Tyrese	Quigley	Aspen Valley Motors	ap@aspenvalleymotors.example.com	780-555-5535	\N	888 Hagenes Burgs	\N	Edmonton	AB	T2Z 8D4	856817749 RT0001	f	\N	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	30	t	\N	\N	2026-12-02 13:01:13.799+05:30	2026-12-02 13:01:13.799+05:30	\N
37f9c1c2-ec51-4d2f-82ac-4216113f7260	BUSINESS	Leduc Oilfield Services Fleet	Velma	Rohan-Bogan	Leduc Oilfield Services Fleet	ap@leducoilfieldservicesfleet.example.com	780-555-3466	\N	34862 Kuhlman Throughway	\N	Edmonton	AB	T7C 0M8	321671936 RT0001	f	\N	617a5ded-b055-4994-9a7e-00731b4b271f	30	f	\N	\N	2026-12-02 13:01:13.8+05:30	2026-12-02 13:01:13.8+05:30	\N
d9846332-bebe-4226-8532-b68af4f09264	BUSINESS	Capital Courier Fleet	Savanna	Bechtelar	Capital Courier Fleet	ap@capitalcourierfleet.example.com	780-555-0612	\N	187 Fadel Divide	\N	Leduc	AB	T6E 4I1	010886385 RT0001	f	\N	617a5ded-b055-4994-9a7e-00731b4b271f	30	t	\N	\N	2026-12-02 13:01:13.802+05:30	2026-12-02 13:01:13.802+05:30	\N
46501b42-ad61-4b94-859d-8560bc67162d	BUSINESS	Badlands Rentals	Harvey	Jaskolski	Badlands Rentals	ap@badlandsrentals.example.com	780-555-1776	\N	327 Koby Bypass	\N	Edmonton	AB	T2T 6P2	525803213 RT0001	f	\N	617a5ded-b055-4994-9a7e-00731b4b271f	30	f	\N	\N	2026-12-02 13:01:13.804+05:30	2026-12-02 13:01:13.804+05:30	\N
2a6552f3-b970-4601-9fb5-69c6bdfb2fd0	BUSINESS	Sunrise Plumbing & Heating	Llewellyn	Prosacco	Sunrise Plumbing & Heating	ap@sunriseplumbingheating.example.com	780-555-3840	\N	2883 Beier Ford	\N	Edmonton	AB	T6Z 9K3	955187753 RT0001	f	\N	617a5ded-b055-4994-9a7e-00731b4b271f	30	t	\N	\N	2026-12-02 13:01:13.805+05:30	2026-12-02 13:01:13.805+05:30	\N
010b877e-f737-45a9-a9b2-1838e1d9b80f	BUSINESS	Tri-County Utilities Fleet	Jerrold	Swaniawski	Tri-County Utilities Fleet	ap@tricountyutilitiesfleet.example.com	780-555-6273	\N	4250 Davonte Trace	\N	Leduc	AB	T7F 9U3	930802124 RT0001	f	\N	617a5ded-b055-4994-9a7e-00731b4b271f	30	f	\N	\N	2026-12-02 13:01:13.807+05:30	2026-12-02 13:01:13.807+05:30	\N
0f45b170-3d04-42cf-a6bb-65e51003d67b	RETAIL	\N	Erin	Testcase1796637192002	Erin Testcase1796637192002	\N	780-555-0188	\N	\N	\N	\N	AB	\N	\N	f	\N	\N	\N	f	\N	\N	2026-12-07 15:23:15.156+05:30	2026-12-07 15:23:20.456+05:30	2026-12-07 15:23:20.454+05:30
6aa5369b-ac0a-4bc6-8aab-c234f6dd310b	RETAIL	\N	Erin	Testcase1796637222336	Erin Testcase1796637222336	\N	780-555-0188	\N	\N	\N	\N	AB	\N	\N	f	\N	\N	\N	f	\N	\N	2026-12-07 15:23:45.4+05:30	2026-12-07 15:23:48.077+05:30	2026-12-07 15:23:48.075+05:30
6b0e6c26-fcb7-4bf7-aebf-f654a54e8af1	RETAIL	\N	Erin	Testcase1796637249417	Erin Testcase1796637249417	\N	780-555-0188	\N	\N	\N	\N	AB	\N	\N	f	\N	\N	\N	f	\N	\N	2026-12-07 15:24:12.664+05:30	2026-12-07 15:24:15.727+05:30	2026-12-07 15:24:15.725+05:30
cb6c33ec-40d3-4c8b-9e67-1826ed00f2b3	RETAIL	\N	Erin	Testcase1796637487288	Erin Testcase1796637487288	\N	780-555-0188	\N	\N	\N	\N	AB	\N	\N	f	\N	\N	\N	f	\N	\N	2026-12-07 15:28:10.349+05:30	2026-12-07 15:28:13.331+05:30	2026-12-07 15:28:13.33+05:30
182426d3-6079-44e5-a32f-6ea352884e23	RETAIL	\N	Erin	Testcase1796637513747	Erin Testcase1796637513747	\N	780-555-0188	\N	\N	\N	\N	AB	\N	\N	f	\N	\N	\N	f	\N	\N	2026-12-07 15:28:36.368+05:30	2026-12-07 15:28:38.859+05:30	2026-12-07 15:28:38.858+05:30
f71648a7-6519-46ee-8211-fab2b9859906	RETAIL	\N	Erin	Testcase1796710373248	Erin Testcase1796710373248	\N	780-555-0188	\N	\N	\N	\N	AB	\N	\N	f	\N	\N	\N	f	\N	\N	2026-12-08 11:42:56.15+05:30	2026-12-08 11:43:01.511+05:30	2026-12-08 11:43:01.51+05:30
ce8cc6dd-b073-4975-8f8b-93846b90e9d2	RETAIL	\N	Erin	Testcase1796794986901	Erin Testcase1796794986901	\N	780-555-0188	\N	\N	\N	\N	AB	\N	\N	f	\N	\N	\N	f	\N	\N	2026-12-09 11:13:09.468+05:30	2026-12-09 11:13:14.207+05:30	2026-12-09 11:13:14.206+05:30
cc020777-5e77-4df2-a704-febd480f028d	RETAIL	\N	Erin	Testcase1796811616761	Erin Testcase1796811616761	\N	780-555-0188	\N	\N	\N	\N	AB	\N	\N	f	\N	\N	\N	f	\N	\N	2026-12-09 15:50:19.166+05:30	2026-12-09 15:50:23.145+05:30	2026-12-09 15:50:23.143+05:30
\.


--
-- Data for Name: disclaimers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.disclaimers (id, name, body, created_at, updated_at, deleted_at) FROM stdin;
399f94e8-af8d-4f7a-93d4-a742b1e39a61	Standard glass warranty	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	2026-12-02 13:01:13.077+05:30	2026-12-02 13:01:13.077+05:30	\N
\.


--
-- Data for Name: invoice_lines; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.invoice_lines (id, invoice_id, sort_order, kind, code, description, quantity, unit_price_cents, taxable, tax_code, tax_rate_bps, line_subtotal_cents, line_tax_cents, line_total_cents) FROM stdin;
a03b0082-74f2-4d8f-8c36-bc0545d8af1d	25c472c7-c7f3-4685-b45c-eeec6c3120a1	0	SERVICE	DOOR-GLASS	Door glass replacement	1.000	23715	t	GST	500	23715	1186	24901
e0e7d66e-c7ff-4108-b843-7970c2825497	25c472c7-c7f3-4685-b45c-eeec6c3120a1	1	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
b5e780a5-9bb8-4c58-8021-64ea00a8c521	25c472c7-c7f3-4685-b45c-eeec6c3120a1	2	SERVICE	CLEANUP	Broken glass cleanup and vacuum	1.000	4165	t	GST	500	4165	208	4373
7c5c8e39-c003-4baa-ba64-29e847a0ebc1	5b1d0130-75a0-4fa0-a0c3-5ea090928ae8	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
2a3f00cd-ab27-4a4e-9bb2-ae82b403814a	5b1d0130-75a0-4fa0-a0c3-5ea090928ae8	1	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
55697371-0b07-4e48-ad43-c1fc59292569	5b1d0130-75a0-4fa0-a0c3-5ea090928ae8	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
f13c495e-220e-4094-9dab-636562ca68b2	5b1d0130-75a0-4fa0-a0c3-5ea090928ae8	3	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	29900	t	GST	500	29900	1495	31395
26cb0178-eeaf-4309-93da-83a49be16717	5b1d0130-75a0-4fa0-a0c3-5ea090928ae8	4	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
dd073967-c581-4d65-9483-07b181ea40ec	a3cf98fd-5d22-4747-b45a-018bb6015dd9	0	SERVICE	DOOR-GLASS	Door glass replacement	1.000	27900	t	GST	500	27900	1395	29295
358d8fd5-172d-4677-a9d7-4c13729db7ca	a3cf98fd-5d22-4747-b45a-018bb6015dd9	1	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
284c0847-eb77-409a-bf37-370ee3a0a4ff	a3cf98fd-5d22-4747-b45a-018bb6015dd9	2	SERVICE	CLEANUP	Broken glass cleanup and vacuum	1.000	4900	t	GST	500	4900	245	5145
e8dc2e48-c9da-435e-abb9-5682a133a4e4	bb470ce1-7ba0-4051-a3cb-6fd834f479b1	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
98f5d787-148b-45ff-add7-22e9bbae4cfb	c8112552-215b-4ae7-85f9-0635836666b8	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
76c89162-5e6a-43e3-a36c-feefc6d05785	c8112552-215b-4ae7-85f9-0635836666b8	1	PART	GD-WS-1006	Windshield - heads-up display, acoustic	1.000	74900	t	GST	500	74900	3745	78645
c5a03bf5-3a8f-45e9-9f60-50eebd32ae36	c8112552-215b-4ae7-85f9-0635836666b8	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
9dad8c6a-a7f6-4c38-9bda-7ea2f105b7bb	c8112552-215b-4ae7-85f9-0635836666b8	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
a5a7764c-e626-44bc-9d7d-c7b362a1c48a	e2f40e89-ded7-4930-9b0a-e089b1b81194	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
d0ab393f-959f-4796-b08d-802563107b0d	e2f40e89-ded7-4930-9b0a-e089b1b81194	1	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
6645fe74-4bdf-4dee-90d4-e7c303ee7055	e2f40e89-ded7-4930-9b0a-e089b1b81194	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
5e30c9eb-fae0-4b6b-94b5-0f793bee1211	e2f40e89-ded7-4930-9b0a-e089b1b81194	3	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
cc5a0b58-4738-496b-a382-991fac3edbaf	e2f40e89-ded7-4930-9b0a-e089b1b81194	4	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
cc7a6f3b-e201-4ff8-8138-9a34811879d4	2fcd1428-d28d-454f-b583-9b633cb1972d	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
04bb0b2e-b3e6-415a-baf2-c34c0eafb6fd	2fcd1428-d28d-454f-b583-9b633cb1972d	1	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
3a8a10e4-1b3c-43cc-b613-e0d32fc6b175	2fcd1428-d28d-454f-b583-9b633cb1972d	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
a53913d6-e7e3-4c29-94ae-7b1cafce5296	2fcd1428-d28d-454f-b583-9b633cb1972d	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
1b32650f-d167-4dba-8f07-921ab4b40204	f2eb1f53-335f-4990-91b5-fa3a3acaf873	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
cc5fdd23-6489-4d48-9282-97a72fbf9cb8	f2eb1f53-335f-4990-91b5-fa3a3acaf873	1	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
3da4bd89-9254-4e1a-8b51-3f846e8f7769	f2eb1f53-335f-4990-91b5-fa3a3acaf873	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
470dd6c9-1448-40d1-947f-9298d0ee40a8	f2eb1f53-335f-4990-91b5-fa3a3acaf873	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
d3f83e64-7002-476e-b29b-a6991d07f2cf	f91a157e-32e2-424f-a2e2-10c24b7f7893	0	SERVICE	DOOR-GLASS	Door glass replacement	1.000	27900	t	GST	500	27900	1395	29295
3fbfc449-4fb1-4125-870d-8e0c5d1f157e	f91a157e-32e2-424f-a2e2-10c24b7f7893	1	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
ac592915-c799-493f-a9af-0327a52eabae	f91a157e-32e2-424f-a2e2-10c24b7f7893	2	SERVICE	CLEANUP	Broken glass cleanup and vacuum	1.000	4900	t	GST	500	4900	245	5145
7a701ba0-489f-4489-b37c-17fe7176d97f	dc992e15-7df8-43b4-8c6a-db9dd9b5ed34	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
02884b14-68a6-4e8d-a8e1-09babc85213a	dc992e15-7df8-43b4-8c6a-db9dd9b5ed34	1	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
967a799b-1dc8-4ef4-9e70-4a2a37eab002	dc992e15-7df8-43b4-8c6a-db9dd9b5ed34	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
30ee59a1-340a-438d-b027-35cec1498ef1	dc992e15-7df8-43b4-8c6a-db9dd9b5ed34	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
fd3c7303-a2cd-4f26-a9a7-ed921818d2dc	6dbdbd01-7941-4e72-a99a-79c1b5935f35	0	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
f0f6ff32-dab3-45a3-a280-70e2a3eedeb3	6dbdbd01-7941-4e72-a99a-79c1b5935f35	1	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
0186adef-0d18-41ea-95db-edefcdfe9805	6dbdbd01-7941-4e72-a99a-79c1b5935f35	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
073aea77-47bb-4ce2-a447-183642b8d762	6dbdbd01-7941-4e72-a99a-79c1b5935f35	3	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
54d78993-7a6c-4c48-9f01-74d083cde2f8	6dbdbd01-7941-4e72-a99a-79c1b5935f35	4	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
8156de7f-4fb1-4b6d-b481-a779fefeaab5	c4c22c9d-a2bc-494c-b77b-4c1e55f00c5b	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
daac9417-3b3c-4fdd-9c19-486ad4b694ee	c4c22c9d-a2bc-494c-b77b-4c1e55f00c5b	1	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	3.000	2000	t	GST	500	6000	300	6300
21e51276-ba58-44f3-822f-cd4e27b96631	d589fe00-a43b-4ac9-acef-4f69a65b612c	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
a857caec-ac86-4894-92d6-52c4900fc536	d589fe00-a43b-4ac9-acef-4f69a65b612c	1	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
8297278f-f9b7-4468-8f9c-468c8f55d43f	d589fe00-a43b-4ac9-acef-4f69a65b612c	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
91afdc23-4210-4e19-bdf7-a03e0109f18a	d589fe00-a43b-4ac9-acef-4f69a65b612c	3	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
60621461-6910-40b0-8b42-2953ab3cf408	d589fe00-a43b-4ac9-acef-4f69a65b612c	4	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
385faf64-7ef8-4f5a-8871-f2db1d6a8cf9	fb0542c4-3e1b-4d97-8c32-deb88b23f211	0	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
db3a9bd8-082f-4f23-b6f7-72eb4df73c35	fb0542c4-3e1b-4d97-8c32-deb88b23f211	1	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
d9932de3-0a64-4360-872d-6717833c85ff	fb0542c4-3e1b-4d97-8c32-deb88b23f211	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
122d5936-844e-4ca1-bc7b-4ce2c591cbc4	fb0542c4-3e1b-4d97-8c32-deb88b23f211	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
40977576-2689-411a-a465-b53d40708b64	52b5a2eb-a139-45d7-89e4-f9d02a6e03ce	0	SERVICE	DOOR-GLASS	Door glass replacement	1.000	27900	t	GST	500	27900	1395	29295
946720f5-cad5-4e08-ae04-9c498496d689	52b5a2eb-a139-45d7-89e4-f9d02a6e03ce	1	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
f5f282ce-9174-4740-8dee-a590c11969e2	52b5a2eb-a139-45d7-89e4-f9d02a6e03ce	2	SERVICE	CLEANUP	Broken glass cleanup and vacuum	1.000	4900	t	GST	500	4900	245	5145
c3437dbc-ac50-418c-b2ac-95d075c02110	e3f68caa-63f1-44b7-bb34-46a48db681d0	0	SERVICE	CRACK-6	Crack repair up to 6 inches	1.000	8900	t	GST	500	8900	445	9345
f2cf8341-67ae-4f01-ad8e-7bba48a4f9ef	70a3e6a3-7295-4cce-8935-2d767d81e6a6	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
7b6646cb-dfe6-45eb-9375-2095054e1164	70a3e6a3-7295-4cce-8935-2d767d81e6a6	1	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
4b53420f-aea2-46a7-9cfa-2b92451bb624	70a3e6a3-7295-4cce-8935-2d767d81e6a6	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
b3c5799e-0835-4098-b0f7-39352d1698ba	70a3e6a3-7295-4cce-8935-2d767d81e6a6	3	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
8ad18bad-50f5-4bfe-b1ad-86a390b5b243	70a3e6a3-7295-4cce-8935-2d767d81e6a6	4	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
4a53c898-5360-49dc-9e6a-6c634033c9e6	7759f16f-8e91-48c9-b419-97c84dea53d4	0	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	49410	t	GST	500	49410	2471	51881
ab4cf5ff-0bcb-46cf-82e8-fe27c425900a	7759f16f-8e91-48c9-b419-97c84dea53d4	1	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
46d7a222-f72a-45e2-ba09-904663afe283	7759f16f-8e91-48c9-b419-97c84dea53d4	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
b101be9e-12c5-4078-87f0-b3be10b83be5	7759f16f-8e91-48c9-b419-97c84dea53d4	3	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	26910	t	GST	500	26910	1346	28256
47b48f61-3a24-494b-982f-55a28f6639a4	7759f16f-8e91-48c9-b419-97c84dea53d4	4	SERVICE	DISPOSAL	Glass disposal fee	1.000	1350	t	GST	500	1350	68	1418
a1bcb1d7-f81d-4bce-a841-87c4c04dbf17	5b951f21-4d22-4746-8a38-56efc11e2aa3	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
87ca192d-1b6c-42fd-8efc-62cd6ae2787d	5b951f21-4d22-4746-8a38-56efc11e2aa3	1	PART	GD-WS-1001	Windshield - full-size pickup, acoustic	1.000	32900	t	GST	500	32900	1645	34545
205f2364-195e-4cb2-9a11-6743b1fd80be	5b951f21-4d22-4746-8a38-56efc11e2aa3	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
523b20de-3c59-4273-b974-85ea2132f804	5b951f21-4d22-4746-8a38-56efc11e2aa3	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
8938ccfe-96df-4ffe-9e58-affd6d643107	8a8eb9ef-6d4a-44e3-8640-9df6a080e2d4	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
138b8700-ac7c-4cc8-b900-5530b470e140	980ff67a-bbbd-4bdb-ade8-8f0e189e4025	0	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	76415	t	GST	500	76415	3821	80236
dc4b6516-dce0-4748-9aca-3036e818c1bf	980ff67a-bbbd-4bdb-ade8-8f0e189e4025	1	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
d73ad798-2711-4ca4-9db6-eb3c89162ad1	980ff67a-bbbd-4bdb-ade8-8f0e189e4025	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
bedf612d-c63d-4fc0-8d7c-084cb18d907d	980ff67a-bbbd-4bdb-ade8-8f0e189e4025	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
fbc3719c-177d-4f0b-8b94-3fcc86630534	4b919dfd-5e3c-4359-98f4-f6792c1d8a4f	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
331da651-3588-435a-ae00-9aa7b92f7865	4b919dfd-5e3c-4359-98f4-f6792c1d8a4f	1	PART	GD-WS-1006	Windshield - heads-up display, acoustic	1.000	74900	t	GST	500	74900	3745	78645
f4fcf1f3-40bc-4d71-a140-9cae2943f9ba	4b919dfd-5e3c-4359-98f4-f6792c1d8a4f	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
e88add70-aebd-47be-9b75-a21dd3eb2266	4b919dfd-5e3c-4359-98f4-f6792c1d8a4f	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
a2c87a73-f452-4d37-9445-4ab137730d3c	24d5bf66-8df3-460c-b999-481e7d9bd9ec	0	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	89900	t	GST	500	89900	4495	94395
6c17c0d9-ed70-4266-b4a8-1e5a07a77b82	24d5bf66-8df3-460c-b999-481e7d9bd9ec	1	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
d92f198d-47ac-4cba-9963-9f52bc9c592e	24d5bf66-8df3-460c-b999-481e7d9bd9ec	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
795fe9a7-8cc4-4345-bb97-5355be5fd61a	24d5bf66-8df3-460c-b999-481e7d9bd9ec	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
07a3d962-f53e-4db9-a5dc-23da66cd0678	f1ebcdb8-e7a8-4005-9c71-3d4f5c4fd477	0	SERVICE	DOOR-GLASS	Door glass replacement	1.000	23715	t	GST	500	23715	1186	24901
8ed99990-7cfa-4ee1-8d94-714ce0db3f81	f1ebcdb8-e7a8-4005-9c71-3d4f5c4fd477	1	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
d54f021b-0ae5-46b8-88dd-3d6a493a94c1	f1ebcdb8-e7a8-4005-9c71-3d4f5c4fd477	2	SERVICE	CLEANUP	Broken glass cleanup and vacuum	1.000	4165	t	GST	500	4165	208	4373
5ea5141e-a7a7-41bb-a11d-93646ca8f6dc	8651d5fe-12b8-44ec-be5a-766e4eb0f63c	0	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	89900	t	GST	500	89900	4495	94395
48523275-6464-498d-9db8-12ccb5e85d41	8651d5fe-12b8-44ec-be5a-766e4eb0f63c	1	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
5851fad6-48a2-4205-b6e8-7fab555cd56c	8651d5fe-12b8-44ec-be5a-766e4eb0f63c	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
067212ec-45cf-49ed-bcb8-a399665e3742	8651d5fe-12b8-44ec-be5a-766e4eb0f63c	3	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	29900	t	GST	500	29900	1495	31395
97085169-a58b-4da4-b607-9bfa78a07d8e	8651d5fe-12b8-44ec-be5a-766e4eb0f63c	4	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
ec3e4786-e756-442f-92d2-bbd52afcd365	c2258b69-b545-40ff-b4d8-fe370af50819	0	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	89900	t	GST	500	89900	4495	94395
84fba4d6-2158-4954-9a1d-f96838ff73bd	c2258b69-b545-40ff-b4d8-fe370af50819	1	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
b8ca3dc3-6935-46ab-8fde-71ffa58ffece	c2258b69-b545-40ff-b4d8-fe370af50819	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
29e89a9f-29ed-4b8e-9b87-b840c022b2a2	c2258b69-b545-40ff-b4d8-fe370af50819	3	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
8b95e55a-a926-4d25-8d2b-0a7091becba1	c2258b69-b545-40ff-b4d8-fe370af50819	4	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
5fe38e43-d58a-46f7-9840-6f1e031b5ce8	584deeaf-07e7-44e6-b2ba-7a48de4716bb	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
800fe0e7-6737-495a-973d-131aa2e8f0cb	584deeaf-07e7-44e6-b2ba-7a48de4716bb	1	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
fe626bb3-2865-4e4f-beee-df77199c1826	584deeaf-07e7-44e6-b2ba-7a48de4716bb	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
30b4aa5c-93b6-45ff-9831-3b1249601811	584deeaf-07e7-44e6-b2ba-7a48de4716bb	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
88f633df-bc17-4307-b33c-b6ad505d5352	5d1183f5-3156-495d-9081-481e4a8e6fb8	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
08ea8983-5e41-4e3c-b579-90d51513d8d7	54834892-d88a-4825-abb6-b7ba47853db2	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
ac65f510-d713-4eee-8f67-c409a37548fc	54834892-d88a-4825-abb6-b7ba47853db2	1	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
4ead97d5-10b2-490a-8ac6-abe80bd1dbc5	54834892-d88a-4825-abb6-b7ba47853db2	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
af5d96cf-a105-4f7a-9138-f5a18b464765	54834892-d88a-4825-abb6-b7ba47853db2	3	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
ab5677d1-11fb-4fa5-965e-c51aabbe9871	54834892-d88a-4825-abb6-b7ba47853db2	4	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
e888a61f-d464-4fd2-bf6d-f7c6a87756f7	c3518bf8-1810-4673-93bc-b999ef8ebb99	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	33065	t	GST	500	33065	1653	34718
25ba0dda-101d-4f22-b5f0-a123a365a34b	c3518bf8-1810-4673-93bc-b999ef8ebb99	1	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
2e441a8a-0efd-49d2-aa2f-0e2867f7542f	c3518bf8-1810-4673-93bc-b999ef8ebb99	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
0e735c23-3669-40a1-beba-513cd825932e	c3518bf8-1810-4673-93bc-b999ef8ebb99	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
11cdf7c0-f653-4317-8db3-d14b17d72d65	9f2b37e6-218b-48df-8087-290b7703ac8a	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5015	t	GST	500	5015	251	5266
e31c32c7-11ad-4839-841a-e683b836e929	3f6e5f6c-7dcf-40f5-b4ad-08bdc0b39be1	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
e558a0a9-e5e6-453c-8a15-9c35fa63ebe1	3f6e5f6c-7dcf-40f5-b4ad-08bdc0b39be1	1	PART	GD-WS-1001	Windshield - full-size pickup, acoustic	1.000	32900	t	GST	500	32900	1645	34545
b11ae2f3-2152-46e1-86a0-9a836d207fee	3f6e5f6c-7dcf-40f5-b4ad-08bdc0b39be1	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
a7c8c22d-884a-4b32-a18c-f6421d19bbbe	3f6e5f6c-7dcf-40f5-b4ad-08bdc0b39be1	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
989d4275-d21a-4354-9239-4f4d15fbd400	4b778754-6d73-4ace-b1e1-31fdde817f28	0	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	89900	t	GST	500	89900	4495	94395
13419216-e8eb-43d2-a561-749da302906a	4b778754-6d73-4ace-b1e1-31fdde817f28	1	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
3590db09-e94f-4cb0-970b-28d1b4866d73	4b778754-6d73-4ace-b1e1-31fdde817f28	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
90b79968-90dd-4b7d-95d6-5c02c58e5a06	4b778754-6d73-4ace-b1e1-31fdde817f28	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
90fbb159-b507-4ac2-b065-9f96fc52836c	0adcae99-6822-49a8-8960-1b0280f12b68	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
dfe9e18d-8f93-4c5e-b58b-4a6f630e2919	30c0f197-d473-464b-97bb-d541cd80a95e	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	33065	t	GST	500	33065	1653	34718
c77f7133-48c4-40f9-aa41-a68f7b7eb3eb	30c0f197-d473-464b-97bb-d541cd80a95e	1	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
8883dea5-2ef0-4d12-8f99-b3c5e484fe8d	30c0f197-d473-464b-97bb-d541cd80a95e	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
05637c24-38ff-45b2-aa7e-28c9f271add2	30c0f197-d473-464b-97bb-d541cd80a95e	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
5746e897-d8c3-4b4e-b9cf-26b40e0a03a1	cd820274-0a32-448e-8681-dd68984f69f1	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	33065	t	GST	500	33065	1653	34718
dae446d3-f9c7-4e9c-9b9f-0278548598ce	cd820274-0a32-448e-8681-dd68984f69f1	1	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
844efc6b-46e2-46f1-a55b-b6f0f573cfdd	cd820274-0a32-448e-8681-dd68984f69f1	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
bc2f9611-ff65-4593-95b1-81a21f68b00e	cd820274-0a32-448e-8681-dd68984f69f1	3	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	16915	t	GST	500	16915	846	17761
09982da4-2d45-46a2-8afb-eecd43872319	cd820274-0a32-448e-8681-dd68984f69f1	4	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
33ddaa46-d7af-4387-9757-bce3eec269cb	aa644f85-a5f2-4981-b526-aa4ef775e0e5	0	SERVICE	MIRROR	Side mirror glass replacement	1.000	9900	t	GST	500	9900	495	10395
0bbf31d3-86b7-48e6-8fb0-72debf3e4497	d9c763e9-10f1-4293-a78c-4b6f44fcac55	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
447ecbed-c6ed-4290-800e-f683789e2203	d9c763e9-10f1-4293-a78c-4b6f44fcac55	1	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	1.000	2000	t	GST	500	2000	100	2100
c3177e4c-c248-4a75-a750-160824366b72	b10974f1-563f-4675-bceb-93fee6278e37	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
87ea438a-76d5-42b6-bdfb-19f4a4451887	5d244164-1067-431b-ac30-fc5607cb202e	0	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
3a693ebd-2dbe-409b-9623-c5f3c436fa22	5d244164-1067-431b-ac30-fc5607cb202e	1	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
d56c6710-49f2-4ad7-8220-ce1d5b41190b	5d244164-1067-431b-ac30-fc5607cb202e	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
0ae2ad6a-8d25-45f1-a2a9-98c61b48a108	5d244164-1067-431b-ac30-fc5607cb202e	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
1aeb9a09-6fcc-4499-ac8d-461d882738b3	00a30408-407f-4b4f-bc7e-e7d9dee915ea	0	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
76101e4e-4ec0-4764-bbe0-bdc6d97fa47e	00a30408-407f-4b4f-bc7e-e7d9dee915ea	1	PART	GD-WS-1001	Windshield - full-size pickup, acoustic	1.000	32900	t	GST	500	32900	1645	34545
66d7d87b-bf8b-4b35-a562-3859e0c4cbdc	00a30408-407f-4b4f-bc7e-e7d9dee915ea	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
82ab4e21-d21f-4b48-9c87-04e687ac2f0e	00a30408-407f-4b4f-bc7e-e7d9dee915ea	3	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	29900	t	GST	500	29900	1495	31395
a2269024-8432-4c99-9ba8-84bf5d52958e	00a30408-407f-4b4f-bc7e-e7d9dee915ea	4	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
565aeeaf-674e-40ee-95aa-b0f0221e2921	f866c340-4c20-40ea-b7de-1f0477326ac7	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5310	t	GST	500	5310	266	5576
9f16629f-d6f7-429e-b681-f9bba410e205	f866c340-4c20-40ea-b7de-1f0477326ac7	1	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	3.000	1800	t	GST	500	5400	270	5670
c17918eb-3589-47fe-89ac-0a1e2744712b	06a55346-a67e-49f5-9dd3-ff099d58b402	0	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	76415	t	GST	500	76415	3821	80236
6e0cc394-02c2-44f5-b1ae-99baa23409d2	06a55346-a67e-49f5-9dd3-ff099d58b402	1	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
e7865a3d-e60f-4c41-a31d-aab85534c7a0	06a55346-a67e-49f5-9dd3-ff099d58b402	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
d1b3de86-d156-467a-a8df-d4bb47448011	06a55346-a67e-49f5-9dd3-ff099d58b402	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
5778da51-8527-4b74-9567-218270694a00	347c524c-ac6d-4f65-9467-36fd73205a57	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
192a4305-cebb-443e-85c0-fa96a4d27b71	347c524c-ac6d-4f65-9467-36fd73205a57	1	PART	GD-WS-1006	Windshield - heads-up display, acoustic	1.000	74900	t	GST	500	74900	3745	78645
0cb0d6e3-e7ed-403b-a9b2-d38364009564	347c524c-ac6d-4f65-9467-36fd73205a57	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
2bc13b25-01ee-4c97-ab1a-8cd6c54a22ae	347c524c-ac6d-4f65-9467-36fd73205a57	3	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	29900	t	GST	500	29900	1495	31395
b04a68e1-f522-49ed-bf62-19f4438a71ed	347c524c-ac6d-4f65-9467-36fd73205a57	4	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
dba6137a-5b1a-4654-9fd9-7784a1293954	e9c07cd2-bf37-4aef-a0b0-8e106485ba29	0	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	46665	t	GST	500	46665	2333	48998
3333d463-eaf8-4eaf-b608-a775f4c91c55	e9c07cd2-bf37-4aef-a0b0-8e106485ba29	1	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
73a87896-8ee6-4214-b3ff-6fb4bb4df480	e9c07cd2-bf37-4aef-a0b0-8e106485ba29	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
4b4ecc14-6725-4627-9c62-2ee9d986e0df	e9c07cd2-bf37-4aef-a0b0-8e106485ba29	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
710ec07d-0473-4141-bbb8-b21752073f80	18a4485d-1254-4c02-96e5-e2cf30b082e6	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	35010	t	GST	500	35010	1751	36761
6bb92cd6-284e-4a14-827a-bde110faee17	18a4485d-1254-4c02-96e5-e2cf30b082e6	1	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
66d3afe6-11db-4d6e-b804-563affca9186	18a4485d-1254-4c02-96e5-e2cf30b082e6	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
5a39f241-e96b-4d23-b00d-5cf3b8d04386	18a4485d-1254-4c02-96e5-e2cf30b082e6	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1350	t	GST	500	1350	68	1418
2572600a-1dff-4451-ba4a-c7b3172a2a75	d80484aa-8569-4df7-9483-ea030dac2b5b	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
b6d71ab1-2fc2-4530-8e01-75730282868d	d80484aa-8569-4df7-9483-ea030dac2b5b	1	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
9c09144b-c9df-4c70-8197-05c6c05c3316	d80484aa-8569-4df7-9483-ea030dac2b5b	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
3d5c7ef2-1bb2-4aae-91de-f8bf0e0cf4ab	d80484aa-8569-4df7-9483-ea030dac2b5b	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
35c4d3d7-49fe-4c2a-bca8-977cc1783170	fbfc92dd-3d9f-4e5e-8fc0-704b4b7146fa	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5015	t	GST	500	5015	251	5266
9c0c3145-732d-46cb-b71f-a98246068eca	fbfc92dd-3d9f-4e5e-8fc0-704b4b7146fa	1	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	2.000	1700	t	GST	500	3400	170	3570
3a11006e-9b2e-409a-8725-1f33746f9a8e	e0453435-b94a-4bfb-b7d4-be89dff00205	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	33065	t	GST	500	33065	1653	34718
20a4e626-1e1e-4a94-8e78-e438f443fdce	e0453435-b94a-4bfb-b7d4-be89dff00205	1	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
78089932-c88d-47e6-9365-eb40e6c1028f	e0453435-b94a-4bfb-b7d4-be89dff00205	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
ef8c4a91-ebe5-4677-bf1b-a89abe8dd9ec	e0453435-b94a-4bfb-b7d4-be89dff00205	3	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	25415	t	GST	500	25415	1271	26686
0e20f966-5584-42bc-8aea-b2c38d08c51e	e0453435-b94a-4bfb-b7d4-be89dff00205	4	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
8228adc5-6265-47ab-849f-601c4804907e	24457867-d0c2-43f2-a69e-46c4dfd75af1	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
6ad41ef7-2f3e-45dc-8f2e-84ccb426106a	24457867-d0c2-43f2-a69e-46c4dfd75af1	1	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
37c84a8c-2cd1-47cb-8f31-c225b5178bb5	24457867-d0c2-43f2-a69e-46c4dfd75af1	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
a42b9d8f-7397-4871-b733-8d711577687b	24457867-d0c2-43f2-a69e-46c4dfd75af1	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
526fb939-932a-4cab-b3bc-c9d17601d68e	0ce4713e-56ac-4ee2-aee1-77edaf2fb9ba	0	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	46665	t	GST	500	46665	2333	48998
d8e9786b-9a10-43c4-ae68-0d231a06f117	0ce4713e-56ac-4ee2-aee1-77edaf2fb9ba	1	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
ac832979-93f2-4df9-be36-a000c8d3d076	0ce4713e-56ac-4ee2-aee1-77edaf2fb9ba	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
5601794a-f30b-4a86-a58e-529156cab263	0ce4713e-56ac-4ee2-aee1-77edaf2fb9ba	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
116e007c-f6f8-4b43-99a5-ec05bbef2647	684ee3fd-e6d4-4cf9-8a47-ebb763d28689	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
07fb3bd9-dda4-42a8-8d19-070649ab0c3d	684ee3fd-e6d4-4cf9-8a47-ebb763d28689	1	PART	GD-WS-1001	Windshield - full-size pickup, acoustic	1.000	32900	t	GST	500	32900	1645	34545
659fe8fb-e21f-4c7c-8d2c-029fce7ba0ce	684ee3fd-e6d4-4cf9-8a47-ebb763d28689	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
5a260a22-d67c-4971-bdb4-aff472c4a9c1	684ee3fd-e6d4-4cf9-8a47-ebb763d28689	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
76dfb147-804f-416f-b2df-9311a1d9e622	f6601033-9d15-4fa7-9b72-10c32c87e315	0	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
152bd5e9-938b-4fb6-9a0d-898030592878	f6601033-9d15-4fa7-9b72-10c32c87e315	1	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
51fadcce-a00b-4eb8-baaa-bc6d9f621ab3	f6601033-9d15-4fa7-9b72-10c32c87e315	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
27c872a7-9111-4e18-95e9-2dc3fbe2234f	f6601033-9d15-4fa7-9b72-10c32c87e315	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
4ec6c1e3-3ce6-4b1e-890e-febd63c7ce9c	823476df-1a19-4893-a222-8249846539f3	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
fd3b9af3-38f0-44e9-b02d-8f76d1449c3a	2932c140-2905-4b0c-949e-ad987eff3a96	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	35010	t	GST	500	35010	1751	36761
0cf8cf74-34b7-4099-ba18-145a270fe818	2932c140-2905-4b0c-949e-ad987eff3a96	1	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
f95e430e-2995-4174-afab-8269aa2a229d	2932c140-2905-4b0c-949e-ad987eff3a96	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
c67c4adb-4ef5-4ffb-86c4-3bfec8f958dd	2932c140-2905-4b0c-949e-ad987eff3a96	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1350	t	GST	500	1350	68	1418
a4ba0bd3-20a1-4c3b-9be2-c66d96fd215e	6ee38929-f64d-4363-8504-fc229b5cfdab	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	33065	t	GST	500	33065	1653	34718
ad830a16-9387-4728-9e11-a0845ced5810	6ee38929-f64d-4363-8504-fc229b5cfdab	1	PART	GD-WS-1006	Windshield - heads-up display, acoustic	1.000	74900	t	GST	500	74900	3745	78645
1bfcc70d-da80-4199-8e8d-42cd891b556f	6ee38929-f64d-4363-8504-fc229b5cfdab	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
1843162c-c50d-44c5-9b08-8ecca3371576	6ee38929-f64d-4363-8504-fc229b5cfdab	3	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
e9eb4644-f291-42ab-aa28-ebc47b26d37e	2b92df34-b42e-4cd5-8302-595287d7e812	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
9f1a4f83-be0d-4df3-8487-8305c0dbdbfc	2b92df34-b42e-4cd5-8302-595287d7e812	1	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	2.000	2000	t	GST	500	4000	200	4200
8f3bbd05-12ac-44a0-8939-13d5d3db4923	43f24350-3fc3-4823-8dce-721d972624d4	0	SERVICE	\N	Rock chip repair (e2e)	1.000	5900	t	GST	500	5900	295	6195
bd0e602a-f12f-4a2b-9a3f-a1e186a0e504	8550970f-4dd1-485a-8cd4-44db437bc1c4	0	SERVICE	\N	Rock chip repair (e2e)	1.000	5900	t	GST	500	5900	295	6195
23dac1a3-465f-4148-b441-06325f6f5616	123da176-1dbd-4d5b-b9af-0998bec6dff5	0	SERVICE	\N	Rock chip repair (e2e)	1.000	5900	t	GST	500	5900	295	6195
a1f3ef15-a21d-4e85-ace7-7ba591258b12	31f0ae82-1d91-4fac-baed-b705381e695b	0	SERVICE	\N	Rock chip repair (e2e)	1.000	5900	t	GST	500	5900	295	6195
ca838ee6-214d-4948-8bf1-7872cf8ddfe9	d5048fe7-11c4-439d-a412-18a86ee5afca	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
1b3d0715-c03f-438b-9905-931d08cbc275	d5048fe7-11c4-439d-a412-18a86ee5afca	1	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	1.000	2000	t	GST	500	2000	100	2100
c058d2ea-fcf8-42c8-b8c4-80a402dd5cd1	292bcf87-d57b-415d-8f99-b942b4f1ba98	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
63bf86e2-7120-47aa-a999-f85d96c4b323	292bcf87-d57b-415d-8f99-b942b4f1ba98	1	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
d6b55e11-477c-498f-848c-20587a42b6cc	292bcf87-d57b-415d-8f99-b942b4f1ba98	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
95f6d1df-70fc-42b5-ab6a-6d30e2a80381	292bcf87-d57b-415d-8f99-b942b4f1ba98	3	PART	GD-MLD-4001	Windshield moulding kit	1.000	4500	t	GST	500	4500	225	4725
0b88c617-87ba-4072-8914-8eb316d5b9bf	17a45fcb-f6dc-4ef9-9263-d09d842a1782	0	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	46665	t	GST	500	46665	2333	48998
e46db5d5-6c57-4e3d-95f2-47f958673fb6	17a45fcb-f6dc-4ef9-9263-d09d842a1782	1	PART	GD-WS-1001	Windshield - full-size pickup, acoustic	1.000	32900	t	GST	500	32900	1645	34545
9801bce4-85b9-49c2-9fa9-afb93bc45bd5	17a45fcb-f6dc-4ef9-9263-d09d842a1782	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
21c4e785-a6f1-41d5-8957-4e3ddf55af31	28b38e3b-dc55-4893-ba15-f4a7c2bf6fed	0	SERVICE	CRACK-6	Crack repair up to 6 inches	1.000	8900	t	GST	500	8900	445	9345
d901ddf5-1b8b-43c3-9fbb-22263da7aff9	0ea51aa2-615f-4d52-836e-8fb0fc41225e	0	SERVICE	DOOR-GLASS	Door glass replacement	1.000	23715	t	GST	500	23715	1186	24901
0fe9e599-abeb-4260-8024-556fb97943f8	0ea51aa2-615f-4d52-836e-8fb0fc41225e	1	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
0aea9178-9702-45c6-9805-47ecff10174c	b6081f9d-eb46-48ef-9829-5c8168b4211c	0	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
546617fc-181f-4e07-b6d0-cfa600274149	b6081f9d-eb46-48ef-9829-5c8168b4211c	1	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
5fece9af-f40e-4f19-9a8b-e2c906232a53	b6081f9d-eb46-48ef-9829-5c8168b4211c	2	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
7a3dfc36-2496-47b6-95c0-8904ade6ba35	b22e273a-c9ed-4262-b707-ddadef104c1d	0	SERVICE	BACK-GLASS	Back glass replacement	1.000	40410	t	GST	500	40410	2021	42431
d9c76aba-4644-4c2a-8ee6-5ed3189e4ba3	b22e273a-c9ed-4262-b707-ddadef104c1d	1	PART	GD-BG-3001	Back glass - pickup, sliding, heated	1.000	39900	t	GST	500	39900	1995	41895
eccf3755-61a7-4c44-a500-2fb5ade8374d	f573fc9c-64a3-4d07-bd64-db5837d85712	0	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
3768f11c-b201-4650-a4c6-999d2108d678	11897bcc-6346-4b79-8e17-022e31859499	0	SERVICE	HEAVY-WS	Heavy equipment windshield install	1.000	55165	t	GST	500	55165	2758	57923
\.


--
-- Data for Name: invoices; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.invoices (id, number, location_id, job_id, customer_id, status, issue_date, due_date, po_number, customer_gst_number, business_gst_number, bill_to_name, bill_to_address, bill_to_email, vehicle_description, vin, disclaimer_text, notes, subtotal_cents, tax_cents, total_cents, amount_paid_cents, voided_at, voided_by_id, void_reason, created_by_id, created_at, updated_at) FROM stdin;
5b1d0130-75a0-4fa0-a0c3-5ea090928ae8	2	2c4ea051-0eab-4189-891e-0ce4326326bb	62799683-0b95-4d2d-8b84-a9251f93da1a	17fdd329-8b54-42fd-8e62-2779421113f1	PAID	2026-09-18	2026-09-18	\N	\N	123456789 RT0001	Allen Beier	8233 Miller Lodge\nEdmonton, AB T1K 5G4	allen_beier63@example.com	2024 Hyundai Elantra	H6DXZU3V6E8Z04H93	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	98700	4935	103635	103635	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-19 04:00:00+05:30	2026-12-02 13:01:13.91+05:30
a3cf98fd-5d22-4747-b45a-018bb6015dd9	3	2c4ea051-0eab-4189-891e-0ce4326326bb	4357044d-576b-4198-9df9-d0bef1164f14	3bf68700-c3ea-43fb-8225-e264888d7d36	PAID	2026-09-23	2026-09-23	\N	\N	123456789 RT0001	Bradford Simonis	225 Gardner Village\nEdmonton, AB T9P 1Q6	bradford_simonis@example.com	2022 Toyota Corolla	N3H80AW5KT1EAWTE3	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	51700	2585	54285	54285	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-24 00:30:00+05:30	2026-12-02 13:01:13.921+05:30
bb470ce1-7ba0-4051-a3cb-6fd834f479b1	4	2c4ea051-0eab-4189-891e-0ce4326326bb	b56cea0a-e7db-4887-814b-64269f74a87a	4ee85f56-19b8-47e0-8a54-abfa2a8386d8	PAID	2026-09-24	2026-09-24	\N	\N	123456789 RT0001	Felicita Gislason	2710 Leannon Courts\nEdmonton, AB T4L 2B2	felicita.gislason76@example.com	2018 Ram 1500	1UDU1L629DPXPE86W	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	5900	295	6195	6195	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-25 02:00:00+05:30	2026-12-02 13:01:13.931+05:30
c8112552-215b-4ae7-85f9-0635836666b8	5	2c4ea051-0eab-4189-891e-0ce4326326bb	eda2ad2a-563c-4e3c-81de-7178f051adf7	5bc7b2de-60db-400e-af5f-0d03848a47b6	PAID	2026-09-24	2026-09-24	\N	\N	123456789 RT0001	Erling Cassin	839 Arvilla Meadow\nDevon, AB T5M 9T7	erling_cassin@example.com	2016 Hyundai Tucson	C20SLA5P439E057G8	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	118800	5940	124740	124740	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-25 02:30:00+05:30	2026-12-02 13:01:13.941+05:30
e2f40e89-ded7-4930-9b0a-e089b1b81194	6	2c4ea051-0eab-4189-891e-0ce4326326bb	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	4d11988b-ba42-4c7b-bf84-5c1608e4b547	PAID	2026-09-28	2026-09-28	\N	\N	123456789 RT0001	Frank Schaden	8911 Hintz-Luettgen Haven\nBeaumont, AB T8B 0U5	frank_schaden@example.com	2022 Nissan Rogue	4FBH1C0X707BM0E40	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	105700	5285	110985	110985	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-28 22:30:00+05:30	2026-12-02 13:01:13.955+05:30
2fcd1428-d28d-454f-b583-9b633cb1972d	7	2c4ea051-0eab-4189-891e-0ce4326326bb	ce8ebe6c-e1c0-432b-965a-12759856e6a7	4ca43d02-080c-48db-bf17-0364e0499124	PAID	2026-09-28	2026-09-28	\N	\N	123456789 RT0001	Kane Cronin	20713 Crystel Mission\nNisku, AB T7J 0G1	kane.cronin@example.com	2021 GMC Yukon	2FU8Y0KU4CGKYM8C2	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	73800	3690	77490	77490	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-28 21:30:00+05:30	2026-12-02 13:01:13.965+05:30
f2eb1f53-335f-4990-91b5-fa3a3acaf873	8	2c4ea051-0eab-4189-891e-0ce4326326bb	d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	00de9948-6706-40c6-9757-5c78160d6f64	PAID	2026-10-03	2026-10-03	\N	\N	123456789 RT0001	Godfrey Bruen	7368 Era Via\nBeaumont, AB T9T 1B8	godfrey.bruen28@example.com	2022 Chevrolet Silverado 1500	08DTGNLS6WVXXBZ6G	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	68800	3440	72240	72240	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-04 04:30:00+05:30	2026-12-02 13:01:13.973+05:30
f91a157e-32e2-424f-a2e2-10c24b7f7893	9	2c4ea051-0eab-4189-891e-0ce4326326bb	bca9eabf-95ae-446e-b985-bc7bfbd79fdb	3bf68700-c3ea-43fb-8225-e264888d7d36	PAID	2026-10-05	2026-10-05	\N	\N	123456789 RT0001	Bradford Simonis	225 Gardner Village\nEdmonton, AB T9P 1Q6	bradford_simonis@example.com	2022 Toyota Corolla	N3H80AW5KT1EAWTE3	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	51700	2585	54285	54285	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-06 02:00:00+05:30	2026-12-02 13:01:13.985+05:30
25c472c7-c7f3-4685-b45c-eeec6c3120a1	1	e1774a18-9527-4061-af9f-3b85bb0f0529	89b3a26d-8e4e-4ed4-992f-96e690f6e26f	01ae4087-bd50-43a9-98e8-dad55f52645b	PAID	2026-09-18	2026-10-18	PO-706635	574020928 RT0001	123456789 RT0001	Northgate Motors	71191 Amy Motorway\nLeduc, AB T9T 2T2	ap@northgatemotors.example.com	2024 Ram 1500	101HB7S6ARV9UVYJ0	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	46780	2339	49119	49119	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-18 23:30:00+05:30	2026-12-02 13:01:14.566+05:30
dc992e15-7df8-43b4-8c6a-db9dd9b5ed34	10	2c4ea051-0eab-4189-891e-0ce4326326bb	25ffa61a-60a5-476f-b74f-21f03d58d467	5bc7b2de-60db-400e-af5f-0d03848a47b6	PAID	2026-10-06	2026-10-06	\N	\N	123456789 RT0001	Erling Cassin	839 Arvilla Meadow\nDevon, AB T5M 9T7	erling_cassin@example.com	2016 Hyundai Tucson	C20SLA5P439E057G8	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	81800	4090	85890	85890	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-07 03:30:00+05:30	2026-12-02 13:01:13.998+05:30
6dbdbd01-7941-4e72-a99a-79c1b5935f35	11	2c4ea051-0eab-4189-891e-0ce4326326bb	64183b13-5a34-4edb-9400-632f148e4e8b	5b81d201-be09-49d7-97a9-fdd676ee61bf	PAID	2026-10-07	2026-10-07	\N	\N	123456789 RT0001	Justina Hoppe	7455 Heller Bypass\nDevon, AB T4E 6P3	justina.hoppe@example.com	2021 Ford F-250 Super Duty	7029YWV1CG9KG8XUM	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	104700	5235	109935	109935	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-07 23:00:00+05:30	2026-12-02 13:01:14.007+05:30
c4c22c9d-a2bc-494c-b77b-4c1e55f00c5b	12	2c4ea051-0eab-4189-891e-0ce4326326bb	f87ecdf9-27d4-403a-b16d-7966dbc0eb52	5bc7b2de-60db-400e-af5f-0d03848a47b6	PAID	2026-10-08	2026-10-08	\N	\N	123456789 RT0001	Erling Cassin	839 Arvilla Meadow\nDevon, AB T5M 9T7	erling_cassin@example.com	2016 Hyundai Tucson	C20SLA5P439E057G8	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	11900	595	12495	12495	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-08 22:30:00+05:30	2026-12-02 13:01:14.015+05:30
d589fe00-a43b-4ac9-acef-4f69a65b612c	13	2c4ea051-0eab-4189-891e-0ce4326326bb	8bedc373-5d60-4bd9-abe1-4505c2d0c729	4d11988b-ba42-4c7b-bf84-5c1608e4b547	PAID	2026-10-09	2026-10-09	\N	\N	123456789 RT0001	Frank Schaden	8911 Hintz-Luettgen Haven\nBeaumont, AB T8B 0U5	frank_schaden@example.com	2022 Nissan Rogue	4FBH1C0X707BM0E40	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	101700	5085	106785	106785	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-10 00:00:00+05:30	2026-12-02 13:01:14.025+05:30
fb0542c4-3e1b-4d97-8c32-deb88b23f211	14	2c4ea051-0eab-4189-891e-0ce4326326bb	5946509e-f88f-431b-9b40-0752cb627a5d	5b81d201-be09-49d7-97a9-fdd676ee61bf	PAID	2026-10-10	2026-10-10	\N	\N	123456789 RT0001	Justina Hoppe	7455 Heller Bypass\nDevon, AB T4E 6P3	justina.hoppe@example.com	2021 Ford F-250 Super Duty	7029YWV1CG9KG8XUM	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	84800	4240	89040	89040	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-10 21:30:00+05:30	2026-12-02 13:01:14.038+05:30
52b5a2eb-a139-45d7-89e4-f9d02a6e03ce	15	e1774a18-9527-4061-af9f-3b85bb0f0529	14b650a8-7a35-4a23-8255-9c4e21abf8ac	140ea1dd-2c8f-4d87-87b0-be42b5c0ac7a	PAID	2026-10-12	2026-10-12	\N	\N	123456789 RT0001	Kelton Wiegand	3754 Wilkinson Mews\nNisku, AB T6T 4V1	kelton_wiegand61@example.com	2012 Chevrolet Tahoe	ZC2864SRZ91FE3F3W	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	51700	2585	54285	54285	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-13 03:30:00+05:30	2026-12-02 13:01:14.048+05:30
e3f68caa-63f1-44b7-bb34-46a48db681d0	16	2c4ea051-0eab-4189-891e-0ce4326326bb	864b53a9-ef6a-4b31-be7b-b48a719e5663	3bf68700-c3ea-43fb-8225-e264888d7d36	PAID	2026-10-14	2026-10-14	\N	\N	123456789 RT0001	Bradford Simonis	225 Gardner Village\nEdmonton, AB T9P 1Q6	bradford_simonis@example.com	2022 Toyota Corolla	N3H80AW5KT1EAWTE3	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	8900	445	9345	9345	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-15 03:30:00+05:30	2026-12-02 13:01:14.055+05:30
70a3e6a3-7295-4cce-8935-2d767d81e6a6	17	2c4ea051-0eab-4189-891e-0ce4326326bb	c05ee3a4-c436-4e3d-9af9-004754f50c6f	cc2cd27f-9187-45a7-bfd3-ad1bef5283ba	PAID	2026-10-15	2026-10-15	\N	\N	123456789 RT0001	Carlo Labadie	573 Dare Fords\nBeaumont, AB T8C 6Q8	carlo.labadie90@example.com	2014 Chevrolet Express	2RX5AJ2YVEMU1XUP8	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	105700	5285	110985	110985	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-15 23:30:00+05:30	2026-12-02 13:01:14.068+05:30
5b951f21-4d22-4746-8a38-56efc11e2aa3	19	2c4ea051-0eab-4189-891e-0ce4326326bb	94fe133f-d266-4cf2-98cc-264641ca1f36	3bf68700-c3ea-43fb-8225-e264888d7d36	PAID	2026-10-19	2026-10-19	\N	\N	123456789 RT0001	Bradford Simonis	225 Gardner Village\nEdmonton, AB T9P 1Q6	bradford_simonis@example.com	2022 Toyota Corolla	N3H80AW5KT1EAWTE3	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	76800	3840	80640	80640	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-19 22:30:00+05:30	2026-12-02 13:01:14.083+05:30
8a8eb9ef-6d4a-44e3-8640-9df6a080e2d4	20	2c4ea051-0eab-4189-891e-0ce4326326bb	16075c7d-2f00-42ec-97f1-c46c4d57671d	3bf68700-c3ea-43fb-8225-e264888d7d36	PAID	2026-10-19	2026-10-19	\N	\N	123456789 RT0001	Bradford Simonis	225 Gardner Village\nEdmonton, AB T9P 1Q6	bradford_simonis@example.com	2022 Toyota Corolla	N3H80AW5KT1EAWTE3	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	5900	295	6195	6195	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-20 02:30:00+05:30	2026-12-02 13:01:14.09+05:30
4b919dfd-5e3c-4359-98f4-f6792c1d8a4f	22	2c4ea051-0eab-4189-891e-0ce4326326bb	a2e67927-2e37-4e68-8db9-cbe356df9f49	cc2cd27f-9187-45a7-bfd3-ad1bef5283ba	PAID	2026-10-22	2026-10-22	\N	\N	123456789 RT0001	Carlo Labadie	573 Dare Fords\nBeaumont, AB T8C 6Q8	carlo.labadie90@example.com	2014 Chevrolet Express	2RX5AJ2YVEMU1XUP8	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	118800	5940	124740	124740	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-22 22:00:00+05:30	2026-12-02 13:01:14.109+05:30
980ff67a-bbbd-4bdb-ade8-8f0e189e4025	21	e1774a18-9527-4061-af9f-3b85bb0f0529	ec340473-8c04-4d15-a597-d4548bfb0052	01ae4087-bd50-43a9-98e8-dad55f52645b	PAID	2026-10-19	2026-11-18	PO-179784	574020928 RT0001	123456789 RT0001	Northgate Motors	71191 Amy Motorway\nLeduc, AB T9T 2T2	ap@northgatemotors.example.com	2025 Nissan Rogue	ZWZ0VX7HFZ1WFATPN	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	111090	5555	116645	116645	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-20 00:00:00+05:30	2026-12-02 13:01:14.567+05:30
24d5bf66-8df3-460c-b999-481e7d9bd9ec	23	2c4ea051-0eab-4189-891e-0ce4326326bb	94f5ae2e-7638-4ecb-8e61-7c114b022526	fcdc71de-ed25-4dc3-8a0f-3b7e728115a6	PAID	2026-10-24	2026-10-24	\N	\N	123456789 RT0001	Lauriane Hoeger	9804 Olson Crest\nNisku, AB T2X 6X7	lauriane_hoeger95@example.com	2019 Jeep Grand Cherokee	BH44JLT87H12DCTFL	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	132800	6640	139440	139440	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-25 00:00:00+05:30	2026-12-02 13:01:14.117+05:30
8651d5fe-12b8-44ec-be5a-766e4eb0f63c	25	2c4ea051-0eab-4189-891e-0ce4326326bb	b97ebd32-b50c-4fc8-803d-e777da3ef176	4ca43d02-080c-48db-bf17-0364e0499124	PAID	2026-10-27	2026-10-27	\N	\N	123456789 RT0001	Kane Cronin	20713 Crystel Mission\nNisku, AB T7J 0G1	kane.cronin@example.com	2021 GMC Yukon	2FU8Y0KU4CGKYM8C2	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	162700	8135	170835	170835	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-28 03:00:00+05:30	2026-12-02 13:01:14.131+05:30
c2258b69-b545-40ff-b4d8-fe370af50819	26	2c4ea051-0eab-4189-891e-0ce4326326bb	7cf68160-111f-47ab-a298-4f9b635b9704	140ea1dd-2c8f-4d87-87b0-be42b5c0ac7a	PAID	2026-10-28	2026-10-28	\N	\N	123456789 RT0001	Kelton Wiegand	3754 Wilkinson Mews\nNisku, AB T6T 4V1	kelton_wiegand61@example.com	2012 Chevrolet Tahoe	ZC2864SRZ91FE3F3W	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	144700	7235	151935	151935	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-29 00:30:00+05:30	2026-12-02 13:01:14.14+05:30
584deeaf-07e7-44e6-b2ba-7a48de4716bb	27	2c4ea051-0eab-4189-891e-0ce4326326bb	66408651-cf27-4912-8425-f8f79b94678f	a240a5ea-6d0f-4d68-ac36-58aab32f8a51	PAID	2026-10-31	2026-10-31	\N	\N	123456789 RT0001	Saul Harris	5359 Remington Hills\nNisku, AB T9S 1T6	saul.harris@example.com	2017 Jeep Grand Cherokee	JGTB1XJ066LRZC1X0	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	81800	4090	85890	85890	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-01 02:30:00+05:30	2026-12-02 13:01:14.148+05:30
5d1183f5-3156-495d-9081-481e4a8e6fb8	28	2c4ea051-0eab-4189-891e-0ce4326326bb	45c20def-fa1c-40e2-8e3e-664617fe81ef	4ca43d02-080c-48db-bf17-0364e0499124	PAID	2026-11-02	2026-11-02	\N	\N	123456789 RT0001	Kane Cronin	20713 Crystel Mission\nNisku, AB T7J 0G1	kane.cronin@example.com	2021 GMC Yukon	2FU8Y0KU4CGKYM8C2	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	5900	295	6195	6195	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-03 03:30:00+05:30	2026-12-02 13:01:14.156+05:30
54834892-d88a-4825-abb6-b7ba47853db2	29	2c4ea051-0eab-4189-891e-0ce4326326bb	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	4d11988b-ba42-4c7b-bf84-5c1608e4b547	PAID	2026-11-06	2026-11-06	\N	\N	123456789 RT0001	Frank Schaden	8911 Hintz-Luettgen Haven\nBeaumont, AB T8B 0U5	frank_schaden@example.com	2017 Toyota Highlander	X6SHZMDL7YK30VLTF	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	88700	4435	93135	93135	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-06 22:30:00+05:30	2026-12-02 13:01:14.164+05:30
c3518bf8-1810-4673-93bc-b999ef8ebb99	30	e1774a18-9527-4061-af9f-3b85bb0f0529	f2553322-10c2-4cff-8a37-7211aa0704d8	9777f9c8-23f4-4704-ab43-448f68b66477	PAID	2026-11-09	2026-12-09	PO-207736	554170656 RT0001	123456789 RT0001	Riverbend Truck Centre	6915 O'Conner Ways\nEdmonton, AB T5P 2R8	ap@riverbendtruckcentre.example.com	2022 Honda Civic	WP8NZ8SE45TSMEAEV	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	62740	3137	65877	65877	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-10 05:30:00+05:30	2026-12-02 13:01:14.58+05:30
9f2b37e6-218b-48df-8087-290b7703ac8a	31	e1774a18-9527-4061-af9f-3b85bb0f0529	b4c92e22-8a08-4a4c-af69-1556bae5a15e	4be877ef-72b4-4edb-a117-772de62348eb	PAID	2026-11-09	2026-12-09	\N	515144105 RT0001	123456789 RT0001	Westfield Chrysler Dealer	934 Sallie Green\nLeduc, AB T6T 9Y5	ap@westfieldchryslerdealer.example.com	2020 Subaru Outback	XRRX1B311J47CGXJR	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	5015	251	5266	5266	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-09 23:30:00+05:30	2026-12-02 13:01:14.585+05:30
3f6e5f6c-7dcf-40f5-b4ad-08bdc0b39be1	32	e1774a18-9527-4061-af9f-3b85bb0f0529	8ad70402-b028-4137-b69c-cd44b453af18	df9016b1-7b74-4a4a-a540-42cbbc3e2264	PAID	2026-11-12	2026-11-12	\N	\N	123456789 RT0001	Leone Hettinger	252 Konopelski Divide\nLeduc, AB T5N 7J4	leone_hettinger@example.com	2025 Honda Pilot	XCWE6CG2Z9NNTC70G	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	76800	3840	80640	80640	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-13 03:00:00+05:30	2026-12-02 13:01:14.191+05:30
4b778754-6d73-4ace-b1e1-31fdde817f28	33	e1774a18-9527-4061-af9f-3b85bb0f0529	92ccf081-4696-42da-87c2-11285f19ba8a	fcdc71de-ed25-4dc3-8a0f-3b7e728115a6	PAID	2026-11-13	2026-11-13	\N	\N	123456789 RT0001	Lauriane Hoeger	9804 Olson Crest\nNisku, AB T2X 6X7	lauriane_hoeger95@example.com	2019 Jeep Grand Cherokee	BH44JLT87H12DCTFL	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	124800	6240	131040	131040	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-14 05:30:00+05:30	2026-12-02 13:01:14.2+05:30
0adcae99-6822-49a8-8960-1b0280f12b68	34	2c4ea051-0eab-4189-891e-0ce4326326bb	12b6adaa-7397-41e0-b49c-225a6410b8fb	a240a5ea-6d0f-4d68-ac36-58aab32f8a51	PAID	2026-11-14	2026-11-14	\N	\N	123456789 RT0001	Saul Harris	5359 Remington Hills\nNisku, AB T9S 1T6	saul.harris@example.com	2017 Jeep Grand Cherokee	JGTB1XJ066LRZC1X0	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	5900	295	6195	6195	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-14 23:00:00+05:30	2026-12-02 13:01:14.208+05:30
aa644f85-a5f2-4981-b526-aa4ef775e0e5	37	e1774a18-9527-4061-af9f-3b85bb0f0529	ccdf1fb2-d785-4dbf-bd95-ae255f19f38d	bc128b35-33b5-40e7-aff2-a433c3f676d9	PAID	2026-11-17	2026-11-17	\N	\N	123456789 RT0001	Lynn Heller	15924 Jess Route\nLeduc, AB T0E 8N5	lynn.heller@example.com	2017 Jeep Grand Cherokee	BL5ADARB5JW30A6T1	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	9900	495	10395	10395	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-17 22:00:00+05:30	2026-12-02 13:01:14.227+05:30
d9c763e9-10f1-4293-a78c-4b6f44fcac55	38	2c4ea051-0eab-4189-891e-0ce4326326bb	91de8e99-37f1-4dad-9c80-689e10bc0eae	4ca43d02-080c-48db-bf17-0364e0499124	PAID	2026-11-19	2026-11-19	\N	\N	123456789 RT0001	Kane Cronin	20713 Crystel Mission\nNisku, AB T7J 0G1	kane.cronin@example.com	2021 GMC Yukon	2FU8Y0KU4CGKYM8C2	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	7900	395	8295	8295	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-20 04:00:00+05:30	2026-12-02 13:01:14.235+05:30
b10974f1-563f-4675-bceb-93fee6278e37	39	e1774a18-9527-4061-af9f-3b85bb0f0529	e4eccd0b-ae9f-4bea-819a-6a6829c60d91	4ee85f56-19b8-47e0-8a54-abfa2a8386d8	PAID	2026-11-23	2026-11-23	\N	\N	123456789 RT0001	Felicita Gislason	2710 Leannon Courts\nEdmonton, AB T4L 2B2	felicita.gislason76@example.com	2013 Subaru Forester	T7AFMDSJH9DSZKM6B	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	5900	295	6195	6195	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-24 00:00:00+05:30	2026-12-02 13:01:14.242+05:30
30c0f197-d473-464b-97bb-d541cd80a95e	35	2c4ea051-0eab-4189-891e-0ce4326326bb	baad50a4-2489-44bd-95ff-c14fbe57324c	9777f9c8-23f4-4704-ab43-448f68b66477	PAID	2026-11-14	2026-12-14	PO-477230	554170656 RT0001	123456789 RT0001	Riverbend Truck Centre	6915 O'Conner Ways\nEdmonton, AB T5P 2R8	ap@riverbendtruckcentre.example.com	2022 Honda Civic	WP8NZ8SE45TSMEAEV	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	79740	3987	83727	83727	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-15 04:30:00+05:30	2026-12-02 13:01:14.577+05:30
cd820274-0a32-448e-8681-dd68984f69f1	36	2c4ea051-0eab-4189-891e-0ce4326326bb	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	a2b6084b-7f96-4d34-9507-5a724d21c281	PAID	2026-11-16	2026-12-16	\N	568603417 RT0001	123456789 RT0001	Prairie Ridge Auto Sales	346 Dina Ridge\nEdmonton, AB T9G 3P9	ap@prairieridgeautosales.example.com	2016 Nissan Rogue	WMJ8ATX538037ZNUB	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	96655	4833	101488	101488	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-17 01:00:00+05:30	2026-12-02 13:01:14.59+05:30
5d244164-1067-431b-ac30-fc5607cb202e	40	2c4ea051-0eab-4189-891e-0ce4326326bb	ceb54f52-9d74-4b56-86df-f271be171456	473d4517-86b8-4fe5-8235-fad0ba05987b	PAID	2026-11-23	2026-11-23	\N	\N	123456789 RT0001	Earnest Brakus	349 Carolyn Fork\nDevon, AB T5T 4P1	earnest.brakus@example.com	2015 Toyota Highlander	VNB0HWRZHS4CJVN73	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	89800	4490	94290	94290	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-24 02:00:00+05:30	2026-12-02 13:01:14.251+05:30
00a30408-407f-4b4f-bc7e-e7d9dee915ea	41	e1774a18-9527-4061-af9f-3b85bb0f0529	e2edae23-6168-486d-b86f-8e4cdaa02d9d	df9016b1-7b74-4a4a-a540-42cbbc3e2264	PAID	2026-11-24	2026-11-24	\N	\N	123456789 RT0001	Leone Hettinger	252 Konopelski Divide\nLeduc, AB T5N 7J4	leone_hettinger@example.com	2012 Jeep Wrangler	G1VWGHAB09E40SG5V	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	122700	6135	128835	128835	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-25 03:00:00+05:30	2026-12-02 13:01:14.263+05:30
347c524c-ac6d-4f65-9467-36fd73205a57	44	2c4ea051-0eab-4189-891e-0ce4326326bb	ef8a7e30-d091-4085-ac60-61272eb1d44e	74c62ea8-c9d0-49ae-b612-0229d337b476	PAID	2026-11-25	2026-11-25	\N	\N	123456789 RT0001	Raegan Purdy	97997 Mitchell-Nolan Fields\nBeaumont, AB T9M 4N9	raegan_purdy@example.com	2024 Toyota Corolla	ERLAYVFD18300ZJ74	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	148700	7435	156135	156135	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-26 04:00:00+05:30	2026-12-02 13:01:14.294+05:30
823476df-1a19-4893-a222-8249846539f3	54	e1774a18-9527-4061-af9f-3b85bb0f0529	8fe13a80-341e-47bd-8c70-525a736c3135	4ee85f56-19b8-47e0-8a54-abfa2a8386d8	PAID	2026-11-30	2026-11-30	\N	\N	123456789 RT0001	Felicita Gislason	2710 Leannon Courts\nEdmonton, AB T4L 2B2	felicita.gislason76@example.com	2018 Ram 1500	1UDU1L629DPXPE86W	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	5900	295	6195	6195	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 23:30:00+05:30	2026-12-02 13:01:14.414+05:30
06a55346-a67e-49f5-9dd3-ff099d58b402	43	e1774a18-9527-4061-af9f-3b85bb0f0529	25446034-bdf6-4173-83e5-98e451b64a7f	4be877ef-72b4-4edb-a117-772de62348eb	PAID	2026-11-25	2026-12-25	\N	515144105 RT0001	123456789 RT0001	Westfield Chrysler Dealer	934 Sallie Green\nLeduc, AB T6T 9Y5	ap@westfieldchryslerdealer.example.com	2014 Ford Explorer	JYGLRE155FNC4FN2B	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	106090	5305	111395	111395	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-26 03:00:00+05:30	2026-12-02 13:01:14.586+05:30
e9c07cd2-bf37-4aef-a0b0-8e106485ba29	45	e1774a18-9527-4061-af9f-3b85bb0f0529	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	4be877ef-72b4-4edb-a117-772de62348eb	PAID	2026-11-26	2026-12-26	\N	515144105 RT0001	123456789 RT0001	Westfield Chrysler Dealer	934 Sallie Green\nLeduc, AB T6T 9Y5	ap@westfieldchryslerdealer.example.com	2020 Toyota Tacoma	2LGGUFG0RRAK6AB7C	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	81340	4067	85407	85407	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-27 06:00:00+05:30	2026-12-02 13:01:14.587+05:30
2932c140-2905-4b0c-949e-ad987eff3a96	55	2c4ea051-0eab-4189-891e-0ce4326326bb	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	37f9c1c2-ec51-4d2f-82ac-4216113f7260	ISSUED	2026-11-30	2026-12-30	\N	321671936 RT0001	123456789 RT0001	Leduc Oilfield Services Fleet	34862 Kuhlman Throughway\nEdmonton, AB T7C 0M8	ap@leducoilfieldservicesfleet.example.com	2024 Subaru Forester	MT7SKBAU77VA5SUY2	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	69760	3489	73249	0	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-30 22:30:00+05:30	2026-12-14 17:08:43.63+05:30
f866c340-4c20-40ea-b7de-1f0477326ac7	42	2c4ea051-0eab-4189-891e-0ce4326326bb	ad823400-61d1-4929-ba47-12d4df5ce747	37f9c1c2-ec51-4d2f-82ac-4216113f7260	ISSUED	2026-11-25	2026-12-25	\N	321671936 RT0001	123456789 RT0001	Leduc Oilfield Services Fleet	34862 Kuhlman Throughway\nEdmonton, AB T7C 0M8	ap@leducoilfieldservicesfleet.example.com	2015 Nissan Rogue	LH4LX3TTFCBPY64G4	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	10710	536	11246	0	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-26 05:00:00+05:30	2026-12-14 17:08:43.803+05:30
d80484aa-8569-4df7-9483-ea030dac2b5b	47	2c4ea051-0eab-4189-891e-0ce4326326bb	69eacfb1-0ef1-4e24-8eed-645cdcc0696f	00de9948-6706-40c6-9757-5c78160d6f64	PAID	2026-11-28	2026-11-28	\N	\N	123456789 RT0001	Godfrey Bruen	7368 Era Via\nBeaumont, AB T9T 1B8	godfrey.bruen28@example.com	2022 Chevrolet Silverado 1500	08DTGNLS6WVXXBZ6G	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	85800	4290	90090	90090	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-29 01:00:00+05:30	2026-12-02 13:01:14.335+05:30
24457867-d0c2-43f2-a69e-46c4dfd75af1	50	2c4ea051-0eab-4189-891e-0ce4326326bb	54b95399-d201-466c-aae3-2f2584a99f5d	00de9948-6706-40c6-9757-5c78160d6f64	PAID	2026-11-30	2026-11-30	\N	\N	123456789 RT0001	Godfrey Bruen	7368 Era Via\nBeaumont, AB T9T 1B8	godfrey.bruen28@example.com	2022 Chevrolet Silverado 1500	08DTGNLS6WVXXBZ6G	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	85800	4290	90090	90090	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-30 23:00:00+05:30	2026-12-02 13:01:14.369+05:30
0ce4713e-56ac-4ee2-aee1-77edaf2fb9ba	51	e1774a18-9527-4061-af9f-3b85bb0f0529	fd1b7b8d-a483-4886-b59c-65352d75779d	9777f9c8-23f4-4704-ab43-448f68b66477	ISSUED	2026-11-30	2026-12-30	PO-863427	554170656 RT0001	123456789 RT0001	Riverbend Truck Centre	6915 O'Conner Ways\nEdmonton, AB T5P 2R8	ap@riverbendtruckcentre.example.com	2016 Chevrolet Silverado 1500	FHPH440W06GDE93DV	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	93340	4667	98007	0	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 22:30:00+05:30	2026-12-02 13:01:14.377+05:30
684ee3fd-e6d4-4cf9-8a47-ebb763d28689	52	2c4ea051-0eab-4189-891e-0ce4326326bb	42dce331-6e1a-4e03-89f4-244016474732	3991d34b-6194-40f9-b9a9-a73785cc3b3c	PAID	2026-11-30	2026-11-30	\N	\N	123456789 RT0001	Doug Franecki	537 Marks Vista\nDevon, AB T3N 3E3	doug_franecki1@example.com	2014 Subaru Outback	1VUX6N20N8WHPN00V	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	76800	3840	80640	80640	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-01 05:00:00+05:30	2026-12-02 13:01:14.39+05:30
f6601033-9d15-4fa7-9b72-10c32c87e315	53	e1774a18-9527-4061-af9f-3b85bb0f0529	6c1676bc-d707-42b3-8889-89a00294ee3a	74c62ea8-c9d0-49ae-b612-0229d337b476	PAID	2026-11-30	2026-11-30	\N	\N	123456789 RT0001	Raegan Purdy	97997 Mitchell-Nolan Fields\nBeaumont, AB T9M 4N9	raegan_purdy@example.com	2024 Toyota Corolla	ERLAYVFD18300ZJ74	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	97800	4890	102690	102690	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 04:00:00+05:30	2026-12-02 13:01:14.402+05:30
e0453435-b94a-4bfb-b7d4-be89dff00205	49	e1774a18-9527-4061-af9f-3b85bb0f0529	a847dec3-7e0c-49de-80c3-453e1429c004	01ae4087-bd50-43a9-98e8-dad55f52645b	PAID	2026-11-30	2026-12-30	PO-044935	574020928 RT0001	123456789 RT0001	Northgate Motors	71191 Amy Motorway\nLeduc, AB T9T 2T2	ap@northgatemotors.example.com	2025 Nissan Rogue	ZWZ0VX7HFZ1WFATPN	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	101155	5058	106213	106213	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 22:30:00+05:30	2026-12-02 13:01:14.568+05:30
fbfc92dd-3d9f-4e5e-8fc0-704b4b7146fa	48	e1774a18-9527-4061-af9f-3b85bb0f0529	58662fdc-372a-4e68-bed6-45596eae630a	a2b6084b-7f96-4d34-9507-5a724d21c281	ISSUED	2026-11-28	2026-12-28	\N	568603417 RT0001	123456789 RT0001	Prairie Ridge Auto Sales	346 Dina Ridge\nEdmonton, AB T9G 3P9	ap@prairieridgeautosales.example.com	2015 Ram 2500	KK24HHJ7ED2MAD2KA	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	8415	421	8836	0	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-28 22:30:00+05:30	2026-12-14 17:08:43.721+05:30
18a4485d-1254-4c02-96e5-e2cf30b082e6	46	2c4ea051-0eab-4189-891e-0ce4326326bb	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	37f9c1c2-ec51-4d2f-82ac-4216113f7260	ISSUED	2026-11-26	2026-12-26	\N	321671936 RT0001	123456789 RT0001	Leduc Oilfield Services Fleet	34862 Kuhlman Throughway\nEdmonton, AB T7C 0M8	ap@leducoilfieldservicesfleet.example.com	2015 Nissan Rogue	LH4LX3TTFCBPY64G4	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	77760	3889	81649	0	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-27 04:30:00+05:30	2026-12-14 17:08:43.809+05:30
2b92df34-b42e-4cd5-8302-595287d7e812	57	2c4ea051-0eab-4189-891e-0ce4326326bb	1aa56061-762d-466d-9265-f13741345e0c	4ca43d02-080c-48db-bf17-0364e0499124	PAID	2026-12-01	2026-12-01	\N	\N	123456789 RT0001	Kane Cronin	20713 Crystel Mission\nNisku, AB T7J 0G1	kane.cronin@example.com	2021 GMC Yukon	2FU8Y0KU4CGKYM8C2	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	9900	495	10395	10395	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-02 00:30:00+05:30	2026-12-02 13:01:14.441+05:30
7759f16f-8e91-48c9-b419-97c84dea53d4	18	2c4ea051-0eab-4189-891e-0ce4326326bb	7d98a213-e69b-4aaf-beea-ed5a4d003274	2a6552f3-b970-4601-9fb5-69c6bdfb2fd0	PAID	2026-10-16	2026-11-15	PO-575658	955187753 RT0001	123456789 RT0001	Sunrise Plumbing & Heating	2883 Beier Ford\nEdmonton, AB T6Z 9K3	ap@sunriseplumbingheating.example.com	2016 Chevrolet Express	3VVTFWVP375UBFWAP	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	123070	6155	129225	129225	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-17 05:00:00+05:30	2026-12-02 13:01:14.571+05:30
f1ebcdb8-e7a8-4005-9c71-3d4f5c4fd477	24	2c4ea051-0eab-4189-891e-0ce4326326bb	0e07495c-95c7-4177-a25c-ca0a94448d93	9777f9c8-23f4-4704-ab43-448f68b66477	PAID	2026-10-26	2026-11-25	PO-958994	554170656 RT0001	123456789 RT0001	Riverbend Truck Centre	6915 O'Conner Ways\nEdmonton, AB T5P 2R8	ap@riverbendtruckcentre.example.com	2014 Jeep Grand Cherokee	2AXBB2DGSBZ174ZKH	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	46780	2339	49119	49119	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-26 22:30:00+05:30	2026-12-02 13:01:14.575+05:30
6ee38929-f64d-4363-8504-fc229b5cfdab	56	e1774a18-9527-4061-af9f-3b85bb0f0529	dc11a5ef-8e00-4c15-a392-a690132670c1	9777f9c8-23f4-4704-ab43-448f68b66477	PAID	2026-11-30	2026-12-30	PO-284630	554170656 RT0001	123456789 RT0001	Riverbend Truck Centre	6915 O'Conner Ways\nEdmonton, AB T5P 2R8	ap@riverbendtruckcentre.example.com	2014 Jeep Grand Cherokee	2AXBB2DGSBZ174ZKH	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	112740	5637	118377	118377	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 06:00:00+05:30	2026-12-02 13:01:14.581+05:30
43f24350-3fc3-4823-8dce-721d972624d4	58	2c4ea051-0eab-4189-891e-0ce4326326bb	aed23fd1-03fb-4a4f-b655-1def72e67a7a	95b542d3-d2bf-40a2-8e19-8de29fe63546	VOID	2026-12-11	2027-01-10	PO-TODAY-1796898103469	856817749 RT0001	123456789 RT0001	Aspen Valley Motors	888 Hagenes Burgs\nEdmonton, AB  T2Z 8D4	ap@aspenvalleymotors.example.com	\N	\N	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	5900	295	6195	0	2026-12-11 15:18:08.829+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	Test invoice (e2e)	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-11 15:18:06.774+05:30	2026-12-11 15:18:08.831+05:30
8550970f-4dd1-485a-8cd4-44db437bc1c4	59	2c4ea051-0eab-4189-891e-0ce4326326bb	aed23fd1-03fb-4a4f-b655-1def72e67a7a	95b542d3-d2bf-40a2-8e19-8de29fe63546	VOID	2026-12-11	2027-01-10	PO-TODAY-1796898103469	856817749 RT0001	123456789 RT0001	Aspen Valley Motors	888 Hagenes Burgs\nEdmonton, AB  T2Z 8D4	ap@aspenvalleymotors.example.com	\N	\N	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	5900	295	6195	0	2026-12-11 15:18:18.24+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	Test invoice (e2e)	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-11 15:18:17.08+05:30	2026-12-11 15:18:18.241+05:30
123da176-1dbd-4d5b-b9af-0998bec6dff5	60	2c4ea051-0eab-4189-891e-0ce4326326bb	aed23fd1-03fb-4a4f-b655-1def72e67a7a	95b542d3-d2bf-40a2-8e19-8de29fe63546	VOID	2026-12-14	2027-01-13	PO-TODAY-1796898103469	856817749 RT0001	123456789 RT0001	Aspen Valley Motors	888 Hagenes Burgs\nEdmonton, AB  T2Z 8D4	ap@aspenvalleymotors.example.com	\N	\N	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	5900	295	6195	0	2026-12-14 15:21:59.5+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	Test invoice (e2e)	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:21:57.34+05:30	2026-12-14 15:21:59.501+05:30
31f0ae82-1d91-4fac-baed-b705381e695b	61	2c4ea051-0eab-4189-891e-0ce4326326bb	aed23fd1-03fb-4a4f-b655-1def72e67a7a	95b542d3-d2bf-40a2-8e19-8de29fe63546	VOID	2026-12-14	2027-01-13	PO-TODAY-1796898103469	856817749 RT0001	123456789 RT0001	Aspen Valley Motors	888 Hagenes Burgs\nEdmonton, AB  T2Z 8D4	ap@aspenvalleymotors.example.com	\N	\N	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	5900	295	6195	0	2026-12-14 15:22:16.483+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	Test invoice (e2e)	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:22:15.69+05:30	2026-12-14 15:22:16.484+05:30
17a45fcb-f6dc-4ef9-9263-d09d842a1782	64	2c4ea051-0eab-4189-891e-0ce4326326bb	6457487b-ce3b-404f-b467-4b11286cdf3f	95b542d3-d2bf-40a2-8e19-8de29fe63546	ISSUED	2026-12-18	2027-01-17	AVM-4471	856817749 RT0001	123456789 RT0001	Aspen Valley Motors	888 Hagenes Burgs\nEdmonton, AB  T2Z 8D4	ap@aspenvalleymotors.example.com	2023 Chevrolet Equinox	63S0YFGTCK31FHUWH	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	83065	4153	87218	0	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.304+05:30	2026-12-18 12:47:26.304+05:30
d5048fe7-11c4-439d-a412-18a86ee5afca	62	2c4ea051-0eab-4189-891e-0ce4326326bb	96c2a377-af03-4cfc-b426-2829bc508a5b	17fdd329-8b54-42fd-8e62-2779421113f1	PAID	2026-12-18	2026-12-18	\N	\N	123456789 RT0001	Allen Beier	8233 Miller Lodge\nEdmonton, AB  T1K 5G4	allen_beier63@example.com	2024 Hyundai Elantra	H6DXZU3V6E8Z04H93	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	7900	395	8295	8295	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:25.942+05:30	2026-12-18 12:47:26.015+05:30
292bcf87-d57b-415d-8f99-b942b4f1ba98	63	2c4ea051-0eab-4189-891e-0ce4326326bb	29f92bbf-fd8f-45bf-9b60-671d4190d48e	3bf68700-c3ea-43fb-8225-e264888d7d36	PAID	2026-12-18	2026-12-18	\N	\N	123456789 RT0001	Bradford Simonis	225 Gardner Village\nEdmonton, AB  T9P 1Q6	bradford_simonis@example.com	2024 Jeep Grand Cherokee	S7HAX25HH373SBZGD	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	76800	3840	80640	80640	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.159+05:30	2026-12-18 12:47:26.197+05:30
28b38e3b-dc55-4893-ba15-f4a7c2bf6fed	65	2c4ea051-0eab-4189-891e-0ce4326326bb	8a0089fa-bce4-4587-81a2-f5613dd32330	3991d34b-6194-40f9-b9a9-a73785cc3b3c	PAID	2026-12-18	2026-12-18	\N	\N	123456789 RT0001	Doug Franecki	537 Marks Vista\nDevon, AB  T3N 3E3	doug_franecki1@example.com	2014 Subaru Outback	1VUX6N20N8WHPN00V	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	8900	445	9345	9345	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.4+05:30	2026-12-18 12:47:26.427+05:30
b6081f9d-eb46-48ef-9829-5c8168b4211c	67	e1774a18-9527-4061-af9f-3b85bb0f0529	7c53f8ba-07a4-494e-898f-f43c00e02ad9	bc128b35-33b5-40e7-aff2-a433c3f676d9	PAID	2026-12-18	2026-12-18	\N	\N	123456789 RT0001	Lynn Heller	15924 Jess Route\nLeduc, AB  T0E 8N5	lynn.heller@example.com	2017 Jeep Grand Cherokee	BL5ADARB5JW30A6T1	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	67300	3365	70665	70665	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.622+05:30	2026-12-18 12:47:26.649+05:30
f573fc9c-64a3-4d07-bd64-db5837d85712	69	e1774a18-9527-4061-af9f-3b85bb0f0529	2cac6eaa-d694-474b-9296-3f95454871e2	a240a5ea-6d0f-4d68-ac36-58aab32f8a51	PAID	2026-12-18	2026-12-18	\N	\N	123456789 RT0001	Saul Harris	5359 Remington Hills\nNisku, AB  T9S 1T6	saul.harris@example.com	2017 Jeep Grand Cherokee	JGTB1XJ066LRZC1X0	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	5900	295	6195	6195	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.847+05:30	2026-12-18 12:47:26.871+05:30
0ea51aa2-615f-4d52-836e-8fb0fc41225e	66	2c4ea051-0eab-4189-891e-0ce4326326bb	6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	01ae4087-bd50-43a9-98e8-dad55f52645b	ISSUED	2026-12-18	2027-01-17	NGM-1208	574020928 RT0001	123456789 RT0001	Northgate Motors	71191 Amy Motorway\nLeduc, AB  T9T 2T2	ap@northgatemotors.example.com	2025 Nissan Rogue	ZWZ0VX7HFZ1WFATPN	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	42615	2131	44746	0	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.522+05:30	2026-12-18 12:47:26.522+05:30
b22e273a-c9ed-4262-b707-ddadef104c1d	68	e1774a18-9527-4061-af9f-3b85bb0f0529	4bf19422-e396-49fc-9298-55e9fe1c40c8	46501b42-ad61-4b94-859d-8560bc67162d	ISSUED	2026-12-18	2027-01-17	BR-889	525803213 RT0001	123456789 RT0001	Badlands Rentals	327 Koby Bypass\nEdmonton, AB  T2T 6P2	ap@badlandsrentals.example.com	2024 Toyota Highlander	NR26GFT73JUJHCAT1	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	80310	4016	84326	0	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.753+05:30	2026-12-18 12:47:26.753+05:30
11897bcc-6346-4b79-8e17-022e31859499	70	e1774a18-9527-4061-af9f-3b85bb0f0529	357f71f5-6708-4f75-a28b-b1e871e887d9	9777f9c8-23f4-4704-ab43-448f68b66477	ISSUED	2026-12-18	2027-01-17	RTC-5520	554170656 RT0001	123456789 RT0001	Riverbend Truck Centre	6915 O'Conner Ways\nEdmonton, AB  T5P 2R8	ap@riverbendtruckcentre.example.com	2022 Honda Civic	WP8NZ8SE45TSMEAEV	Warranty: workmanship on installed glass is covered against leaks and wind noise for as long as you own the vehicle. Rock chip repairs reduce the chance of a crack spreading but cannot guarantee it; a failed repair may be credited toward a replacement. Do not drive for at least one hour after a windshield installation, and leave the retention tape on for 24 hours. Driver-assistance cameras must be calibrated after windshield replacement; declining calibration is at the customer's risk.	\N	55165	2758	57923	0	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.967+05:30	2026-12-18 12:47:26.967+05:30
\.


--
-- Data for Name: job_lines; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.job_lines (id, job_id, sort_order, catalog_item_id, kind, code, description, quantity, unit_price_cents, taxable, tax_code, tax_rate_bps, line_subtotal_cents, line_tax_cents, line_total_cents) FROM stdin;
92d47a1b-9f03-457d-a865-da69215dbada	89b3a26d-8e4e-4ed4-992f-96e690f6e26f	0	88d6cce6-8cf0-4d31-b888-c6fce7ffda6e	SERVICE	DOOR-GLASS	Door glass replacement	1.000	23715	t	GST	500	23715	1186	24901
bdb5f62a-15fb-42b6-be16-d0cd7dff2f1c	89b3a26d-8e4e-4ed4-992f-96e690f6e26f	1	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
da5df827-127e-43a9-995d-1961e0ef92c6	89b3a26d-8e4e-4ed4-992f-96e690f6e26f	2	45092bc2-e1ac-41d6-8985-e8105bbf85e6	SERVICE	CLEANUP	Broken glass cleanup and vacuum	1.000	4165	t	GST	500	4165	208	4373
9f9f3ff9-1b11-412f-9206-75c10a2b5f5a	62799683-0b95-4d2d-8b84-a9251f93da1a	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
cbec0b93-eb8e-4f42-89bc-97065187aa71	62799683-0b95-4d2d-8b84-a9251f93da1a	1	e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
154147a4-bc07-47d1-9f72-37bd1718ad8a	62799683-0b95-4d2d-8b84-a9251f93da1a	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
ae62cbfd-eaf6-450f-95ef-5fc153b7c71b	62799683-0b95-4d2d-8b84-a9251f93da1a	3	a264d12e-e0dc-4004-8dbd-456a602a7afc	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	29900	t	GST	500	29900	1495	31395
3d3317bb-c520-47c8-be83-259e7f6600e4	62799683-0b95-4d2d-8b84-a9251f93da1a	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
0f1f86f8-c882-4ca5-88c8-e892a3a9e304	4357044d-576b-4198-9df9-d0bef1164f14	0	88d6cce6-8cf0-4d31-b888-c6fce7ffda6e	SERVICE	DOOR-GLASS	Door glass replacement	1.000	27900	t	GST	500	27900	1395	29295
c92c6de3-4f0b-4e6b-8408-c8c304fa30d4	4357044d-576b-4198-9df9-d0bef1164f14	1	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
b33bf3de-bbe2-470d-8130-56514c6070a8	4357044d-576b-4198-9df9-d0bef1164f14	2	45092bc2-e1ac-41d6-8985-e8105bbf85e6	SERVICE	CLEANUP	Broken glass cleanup and vacuum	1.000	4900	t	GST	500	4900	245	5145
6503a67e-949f-4c9c-aa90-77b7dead61fd	b56cea0a-e7db-4887-814b-64269f74a87a	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
3950a256-9d9e-4d57-a64c-b57a53437d04	eda2ad2a-563c-4e3c-81de-7178f051adf7	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
c633dbb9-0061-43e7-a72b-4d55a8d3c52d	eda2ad2a-563c-4e3c-81de-7178f051adf7	1	4fabb643-b011-4861-8025-9fb255d0ef3e	PART	GD-WS-1006	Windshield - heads-up display, acoustic	1.000	74900	t	GST	500	74900	3745	78645
368825bb-cb7f-4ead-8209-47f191736d54	eda2ad2a-563c-4e3c-81de-7178f051adf7	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
c62fe664-dcc4-460d-a902-f53ab137ada1	eda2ad2a-563c-4e3c-81de-7178f051adf7	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
138b0abd-7126-4559-ba22-35306a9c08ef	04e942b4-ffcb-4a2e-8a5f-4403ed2dfc5f	0	1e3d2447-4eb6-4065-9086-3a32a6e01e82	SERVICE	BACK-GLASS	Back glass replacement	1.000	38165	t	GST	500	38165	1908	40073
0d119360-1f09-47e6-b403-049ef94b0be9	04e942b4-ffcb-4a2e-8a5f-4403ed2dfc5f	1	6593d793-3b89-4783-96ad-061a875073f7	PART	GD-BG-3001	Back glass - pickup, sliding, heated	1.000	39900	t	GST	500	39900	1995	41895
0200c7cf-4473-4d08-b83f-a6e1e67c191d	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
faad5bf7-dc17-4b6f-8a83-0626ea62ce31	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
11f86a27-5528-4a7b-a0b0-2af8f1f706e2	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
7224265e-1bd2-4f60-843a-6ccb9df328b5	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
1603c366-288e-429b-98bd-8a8d56ae2063	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
8181fd01-e396-4f67-b486-46a0a8023cbb	ce8ebe6c-e1c0-432b-965a-12759856e6a7	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
86228d33-e0a4-4fe3-a4a6-e87d193cf0fb	ce8ebe6c-e1c0-432b-965a-12759856e6a7	1	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
5bdfdb5a-d28d-4e4d-8465-58675fdee505	ce8ebe6c-e1c0-432b-965a-12759856e6a7	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
c6302633-2ec6-42d0-bbd7-c49c11d0dad3	ce8ebe6c-e1c0-432b-965a-12759856e6a7	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
febba27c-a2d9-44f7-a773-5d0b4eaa07b1	d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
e20f5acd-5dbc-43ea-8ecd-6bb0cf9192ed	d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	1	e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
984f93b6-166a-4677-8e44-cfc6aaf2543e	d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
767945e4-438f-4024-bf47-6ec90c1b608e	d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
550f6f35-eaa1-486c-b088-41250fe4e0dd	4bcb0d91-384a-46f5-b35c-e0bbfdfa40e5	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5015	t	GST	500	5015	251	5266
0dc21141-8ae6-4d15-bc43-2001e1918c44	bca9eabf-95ae-446e-b985-bc7bfbd79fdb	0	88d6cce6-8cf0-4d31-b888-c6fce7ffda6e	SERVICE	DOOR-GLASS	Door glass replacement	1.000	27900	t	GST	500	27900	1395	29295
111988b2-217f-4512-b4ed-8e7e75127278	bca9eabf-95ae-446e-b985-bc7bfbd79fdb	1	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
78ef219e-ecb6-4deb-895c-3abe655c2482	bca9eabf-95ae-446e-b985-bc7bfbd79fdb	2	45092bc2-e1ac-41d6-8985-e8105bbf85e6	SERVICE	CLEANUP	Broken glass cleanup and vacuum	1.000	4900	t	GST	500	4900	245	5145
18b4005a-fad2-4616-8760-b842c7239fed	05e4b481-4d7e-4ad8-9419-27ade94eca47	0	1aee4410-7dd5-47c8-b5b3-31abedc981d6	SERVICE	CRACK-6	Crack repair up to 6 inches	1.000	8900	t	GST	500	8900	445	9345
84d8533f-3f11-4078-a8af-f41dfddc841b	25ffa61a-60a5-476f-b74f-21f03d58d467	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
11e9ed06-8486-451d-9240-83218ddbd5b9	25ffa61a-60a5-476f-b74f-21f03d58d467	1	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
8fe0a26e-6ef8-48c5-b18d-6cd32cbd95a1	25ffa61a-60a5-476f-b74f-21f03d58d467	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
bcbb5d49-6031-4b3c-ab36-295c6ac2936d	25ffa61a-60a5-476f-b74f-21f03d58d467	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
c7c4b756-4280-4f8a-9867-deda472cacb6	64183b13-5a34-4edb-9400-632f148e4e8b	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
12365403-316d-4ea6-ad91-ecc1f7bc3c6d	64183b13-5a34-4edb-9400-632f148e4e8b	1	e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
b41af323-2257-43ff-ae92-9603f12832b1	64183b13-5a34-4edb-9400-632f148e4e8b	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
ad9a591f-c485-4e7c-8d2b-0d13502d079b	64183b13-5a34-4edb-9400-632f148e4e8b	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
6eda669a-33e6-40e0-a188-444d36bec187	64183b13-5a34-4edb-9400-632f148e4e8b	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
78f746a1-0d3c-42bb-9aaf-21dbc5f8bfba	f87ecdf9-27d4-403a-b16d-7966dbc0eb52	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
5c22dfdc-c701-4874-af10-c1dbc6170103	f87ecdf9-27d4-403a-b16d-7966dbc0eb52	1	28343583-7ddb-4a51-b04a-4579e1e8033a	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	3.000	2000	t	GST	500	6000	300	6300
03d1a432-b936-4b55-b5b8-83ac645930fe	8bedc373-5d60-4bd9-abe1-4505c2d0c729	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
72db1cba-7080-4ef6-9990-a0690389d545	8bedc373-5d60-4bd9-abe1-4505c2d0c729	1	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
3690c02f-9bcd-42b4-b82c-cd42bcf822c8	8bedc373-5d60-4bd9-abe1-4505c2d0c729	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
b82c56a1-29d7-4c8f-ba27-6b7a50d077b0	8bedc373-5d60-4bd9-abe1-4505c2d0c729	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
f5c1dd17-86df-43e2-a730-37aa1a403d71	8bedc373-5d60-4bd9-abe1-4505c2d0c729	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
93a36ca5-ef3a-4000-91e4-927746ebc9f8	c0f629b8-8450-4a17-bf9f-4292a12033b3	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
0fb63789-cca2-4c76-b523-0ecbcf29fd98	c0f629b8-8450-4a17-bf9f-4292a12033b3	1	e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
8890a08f-6c74-4d82-8553-6b788d55ec8a	c0f629b8-8450-4a17-bf9f-4292a12033b3	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
0388c50e-d2de-44cc-bb0a-dcb45be263fa	c0f629b8-8450-4a17-bf9f-4292a12033b3	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
49f375b6-5148-4f23-a170-ef3be0ce3797	5946509e-f88f-431b-9b40-0752cb627a5d	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
69e5e3fb-f8dd-4f41-affe-51ee21ca572f	5946509e-f88f-431b-9b40-0752cb627a5d	1	e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
56159beb-3ec7-4a38-aa32-b7ee2ad7b7e7	5946509e-f88f-431b-9b40-0752cb627a5d	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
a0751a38-c4c6-4743-a0b5-492251f76f2d	5946509e-f88f-431b-9b40-0752cb627a5d	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
b3d67685-a2e1-48e7-b252-35bbee83cfc1	14b650a8-7a35-4a23-8255-9c4e21abf8ac	0	88d6cce6-8cf0-4d31-b888-c6fce7ffda6e	SERVICE	DOOR-GLASS	Door glass replacement	1.000	27900	t	GST	500	27900	1395	29295
7603eedc-84e7-477a-90d0-63b557d21a54	14b650a8-7a35-4a23-8255-9c4e21abf8ac	1	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
51269bb8-94cc-4ff5-95f0-0b35e1af37bd	14b650a8-7a35-4a23-8255-9c4e21abf8ac	2	45092bc2-e1ac-41d6-8985-e8105bbf85e6	SERVICE	CLEANUP	Broken glass cleanup and vacuum	1.000	4900	t	GST	500	4900	245	5145
353a533d-e341-4ebb-99dd-4d341ac2e157	864b53a9-ef6a-4b31-be7b-b48a719e5663	0	1aee4410-7dd5-47c8-b5b3-31abedc981d6	SERVICE	CRACK-6	Crack repair up to 6 inches	1.000	8900	t	GST	500	8900	445	9345
1b520a2b-dd66-4d9f-bef5-1068d0d95daf	27dcab39-0a18-4306-af8a-ba9c367ecfe3	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
45ca1b96-a139-4c8b-bee0-1c012063465a	27dcab39-0a18-4306-af8a-ba9c367ecfe3	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
6e9bdb8e-7471-4f8f-8842-7cc429836315	27dcab39-0a18-4306-af8a-ba9c367ecfe3	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
c2ed7f59-a682-4740-8f78-1fe53ebea923	27dcab39-0a18-4306-af8a-ba9c367ecfe3	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
0d006a1b-e50a-4258-9e18-80e037a92e9f	27dcab39-0a18-4306-af8a-ba9c367ecfe3	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
145cd7a0-b12d-4327-94df-fc83afbe152c	c05ee3a4-c436-4e3d-9af9-004754f50c6f	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
80bb218e-5575-44d9-898f-61deafc51686	c05ee3a4-c436-4e3d-9af9-004754f50c6f	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
6756c5b3-8850-4fce-9ae3-74d7fadbfd14	c05ee3a4-c436-4e3d-9af9-004754f50c6f	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
5dfc6fad-020b-4bfd-af0a-af951216d6e0	c05ee3a4-c436-4e3d-9af9-004754f50c6f	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
4c2c5380-e7af-496e-bbfa-70e55b0b2f07	c05ee3a4-c436-4e3d-9af9-004754f50c6f	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
200632fa-6260-4232-a1a1-7acf1b15a4bc	7d98a213-e69b-4aaf-beea-ed5a4d003274	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	49410	t	GST	500	49410	2471	51881
e992df56-7e14-459e-b1e3-9903f1fc068a	7d98a213-e69b-4aaf-beea-ed5a4d003274	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
740645fc-8e4d-4c30-8a76-edceefd0580a	7d98a213-e69b-4aaf-beea-ed5a4d003274	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
b96179dc-d4f2-4e7f-9708-095b8b7db8f6	7d98a213-e69b-4aaf-beea-ed5a4d003274	3	a264d12e-e0dc-4004-8dbd-456a602a7afc	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	26910	t	GST	500	26910	1346	28256
e1c17188-b677-49fd-99a8-793b1acd8507	7d98a213-e69b-4aaf-beea-ed5a4d003274	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1350	t	GST	500	1350	68	1418
9772027a-1f21-4ce8-bcf3-40fd5c14066a	94fe133f-d266-4cf2-98cc-264641ca1f36	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
c492df20-8f1b-4b17-b095-7b8fe0ee4ee9	94fe133f-d266-4cf2-98cc-264641ca1f36	1	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	PART	GD-WS-1001	Windshield - full-size pickup, acoustic	1.000	32900	t	GST	500	32900	1645	34545
bcf095f0-eb31-414a-bf5d-d16e4b7c7e17	94fe133f-d266-4cf2-98cc-264641ca1f36	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
21e2f140-b069-41f0-af5e-1eacda03b5d6	94fe133f-d266-4cf2-98cc-264641ca1f36	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
11e9ec0b-3ead-42b8-ac6d-572e52476995	16075c7d-2f00-42ec-97f1-c46c4d57671d	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
4adeb2eb-c8e5-4f59-a7b7-21101c758f49	ec340473-8c04-4d15-a597-d4548bfb0052	0	db1bdab1-bdbc-4bcd-97a7-4d671106055f	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	76415	t	GST	500	76415	3821	80236
adb79ce5-440d-485f-87f8-ff6d55d129e2	ec340473-8c04-4d15-a597-d4548bfb0052	1	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
b5b50b50-7251-47aa-8ac1-25a28f5b6d3b	ec340473-8c04-4d15-a597-d4548bfb0052	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
ca919b46-72e2-4740-a20f-a603314da8ee	ec340473-8c04-4d15-a597-d4548bfb0052	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
a4af32fb-193c-472a-bc84-917c98b86f66	9ae55224-39e0-42cf-b67d-f69643bf565a	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
8b897012-2e54-490e-8d31-7f50bbcf7e9c	9ae55224-39e0-42cf-b67d-f69643bf565a	1	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
db7ad786-e9cd-49cd-83a2-9f6f39572009	9ae55224-39e0-42cf-b67d-f69643bf565a	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
fe5ee167-3831-4581-83fa-8faac652b560	9ae55224-39e0-42cf-b67d-f69643bf565a	3	a264d12e-e0dc-4004-8dbd-456a602a7afc	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	29900	t	GST	500	29900	1495	31395
113dee2a-5152-477f-ab83-4c2cb0e201dd	9ae55224-39e0-42cf-b67d-f69643bf565a	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
17e70225-8ba5-4707-b6a1-81020fadea29	a2e67927-2e37-4e68-8db9-cbe356df9f49	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
79380b37-b12c-4145-924c-75eb191c4780	a2e67927-2e37-4e68-8db9-cbe356df9f49	1	4fabb643-b011-4861-8025-9fb255d0ef3e	PART	GD-WS-1006	Windshield - heads-up display, acoustic	1.000	74900	t	GST	500	74900	3745	78645
9ad87a35-7058-4e2a-bb82-362d69b67ab0	a2e67927-2e37-4e68-8db9-cbe356df9f49	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
e92e6e0b-edd7-4ddb-9dfb-72a5c19f10f2	a2e67927-2e37-4e68-8db9-cbe356df9f49	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
e114acdb-89da-4964-bd11-a0b58f5c7aee	94f5ae2e-7638-4ecb-8e61-7c114b022526	0	db1bdab1-bdbc-4bcd-97a7-4d671106055f	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	89900	t	GST	500	89900	4495	94395
88d2ef62-2e07-4a4c-84fc-c2092080b2f8	94f5ae2e-7638-4ecb-8e61-7c114b022526	1	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
f3f71850-8921-47dd-90a7-f5206b4876b9	94f5ae2e-7638-4ecb-8e61-7c114b022526	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
8dcd53f9-0164-4f3d-bfa4-ccc0a9024cfd	94f5ae2e-7638-4ecb-8e61-7c114b022526	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
a731fecd-e93f-4695-87e2-7b23f739a044	0e07495c-95c7-4177-a25c-ca0a94448d93	0	88d6cce6-8cf0-4d31-b888-c6fce7ffda6e	SERVICE	DOOR-GLASS	Door glass replacement	1.000	23715	t	GST	500	23715	1186	24901
84efb2d4-1a69-4a75-9ffb-1adf3fc777cc	0e07495c-95c7-4177-a25c-ca0a94448d93	1	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
3add571e-05f6-4e10-a5ba-0f422dfb9aff	0e07495c-95c7-4177-a25c-ca0a94448d93	2	45092bc2-e1ac-41d6-8985-e8105bbf85e6	SERVICE	CLEANUP	Broken glass cleanup and vacuum	1.000	4165	t	GST	500	4165	208	4373
4008af4b-690b-4402-b89d-3066c26deb44	b97ebd32-b50c-4fc8-803d-e777da3ef176	0	db1bdab1-bdbc-4bcd-97a7-4d671106055f	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	89900	t	GST	500	89900	4495	94395
a3122246-8ed0-4c22-8163-7126b4408eea	b97ebd32-b50c-4fc8-803d-e777da3ef176	1	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
c2479923-6c34-4f6b-9527-ad2ad3ba7693	b97ebd32-b50c-4fc8-803d-e777da3ef176	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
db07397a-3025-4fae-b088-2a7992d3d294	b97ebd32-b50c-4fc8-803d-e777da3ef176	3	a264d12e-e0dc-4004-8dbd-456a602a7afc	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	29900	t	GST	500	29900	1495	31395
99cc711f-b932-4585-9664-71b211fdd412	b97ebd32-b50c-4fc8-803d-e777da3ef176	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
6456a803-9fb7-421e-b563-dfa8e84fde01	7cf68160-111f-47ab-a298-4f9b635b9704	0	db1bdab1-bdbc-4bcd-97a7-4d671106055f	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	89900	t	GST	500	89900	4495	94395
37c1d1d4-7219-4b1d-8247-a5e03498392b	7cf68160-111f-47ab-a298-4f9b635b9704	1	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
5169a289-f73f-44e2-ad9e-b5b1555ddfd6	7cf68160-111f-47ab-a298-4f9b635b9704	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
a3226728-33f6-435f-ab8e-d22508fcec87	7cf68160-111f-47ab-a298-4f9b635b9704	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
54e930fd-d71c-4858-abf4-5ac78e3f938c	7cf68160-111f-47ab-a298-4f9b635b9704	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
512bab9e-7a4f-42c6-84f2-1cb71b6da88c	66408651-cf27-4912-8425-f8f79b94678f	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
2c190675-6494-459f-b1e7-2531c1d9f7ed	66408651-cf27-4912-8425-f8f79b94678f	1	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
86e55b87-1b95-41ae-9c92-15074a74b1e4	66408651-cf27-4912-8425-f8f79b94678f	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
454a8f5f-a242-486c-af41-c67fb759f086	66408651-cf27-4912-8425-f8f79b94678f	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
4bb515a2-0bc9-49f9-b0ba-d4239bc4568f	45c20def-fa1c-40e2-8e3e-664617fe81ef	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
a2af161d-854e-4f31-bb04-05415496b3a0	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
20d0f256-3ee4-446b-b048-7251adc18b0f	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	1	e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
663ce5a1-309d-4bd2-8d3d-f312186f9af6	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
cc96ff85-35b1-4fe5-b697-b653deb366c8	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
67de2ee8-98eb-4f55-a5c4-e39e68a5f760	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
55febb6d-8031-45c7-9607-d77f52670337	f2553322-10c2-4cff-8a37-7211aa0704d8	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	33065	t	GST	500	33065	1653	34718
b11ea07a-b3ba-400a-bce7-81792f012dd3	f2553322-10c2-4cff-8a37-7211aa0704d8	1	e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
3749b4b5-a992-44ab-b938-d35b2c383a3e	f2553322-10c2-4cff-8a37-7211aa0704d8	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
789071f5-b4c0-426e-a3aa-6dc08739a6f8	f2553322-10c2-4cff-8a37-7211aa0704d8	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
46d1050f-bcfe-4326-8606-636c499f6f62	b4c92e22-8a08-4a4c-af69-1556bae5a15e	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5015	t	GST	500	5015	251	5266
d6a558f6-4705-442b-9bad-44a4c3e82f39	4fe26398-82bc-4255-bfd9-ae499a32c1a5	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
e1db76e8-0216-475f-b093-0fcde9fd5bbc	4fe26398-82bc-4255-bfd9-ae499a32c1a5	1	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
213e289d-29d4-4783-aded-abdb875f2b11	4fe26398-82bc-4255-bfd9-ae499a32c1a5	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
57d341c1-994c-4fdb-a391-ca20d445baba	4fe26398-82bc-4255-bfd9-ae499a32c1a5	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
9c30649e-dafe-4b3b-8ed3-5d2d692922e2	8ad70402-b028-4137-b69c-cd44b453af18	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
3ea3d7f9-874a-4530-b13a-91ba6e253379	8ad70402-b028-4137-b69c-cd44b453af18	1	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	PART	GD-WS-1001	Windshield - full-size pickup, acoustic	1.000	32900	t	GST	500	32900	1645	34545
43154710-ff38-4757-958e-e5db1b53dd5f	8ad70402-b028-4137-b69c-cd44b453af18	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
f56bc2dc-def1-4f34-9fef-429ce2733d99	8ad70402-b028-4137-b69c-cd44b453af18	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
267279fd-cf2d-4748-abb6-d1740a55f148	92ccf081-4696-42da-87c2-11285f19ba8a	0	db1bdab1-bdbc-4bcd-97a7-4d671106055f	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	89900	t	GST	500	89900	4495	94395
85510020-8956-46a1-96c0-b3a30a829cad	92ccf081-4696-42da-87c2-11285f19ba8a	1	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
612bd841-1f1c-4d9c-b6b9-f3aba53d268b	92ccf081-4696-42da-87c2-11285f19ba8a	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
9f073249-475a-4170-984b-41f7e015c38a	92ccf081-4696-42da-87c2-11285f19ba8a	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
bb8892ee-c77c-4af5-b9d8-e732accc9839	12b6adaa-7397-41e0-b49c-225a6410b8fb	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
cc097057-dc50-4db9-a5d4-c294896ce9d6	baad50a4-2489-44bd-95ff-c14fbe57324c	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	33065	t	GST	500	33065	1653	34718
8ec23383-7728-448a-856b-c7742f931724	baad50a4-2489-44bd-95ff-c14fbe57324c	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
b41e801c-f2f9-482b-8b81-0d9671c56245	baad50a4-2489-44bd-95ff-c14fbe57324c	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
79aae4d4-78bd-4738-b6cb-858d945d51d1	baad50a4-2489-44bd-95ff-c14fbe57324c	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
96f4ad33-4a10-47c2-94a3-adc1b76b09de	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	33065	t	GST	500	33065	1653	34718
0fbdf156-de09-4166-9701-2f674699c4c4	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
9c78d508-ab90-49c2-85e2-7e20722c3587	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
93088c5f-37fc-4632-bbe9-9347227656a2	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	16915	t	GST	500	16915	846	17761
f6392481-3488-4550-92c4-4d86cba4e47b	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
59972be3-b2d1-435b-a9d6-357ea68135e2	ccdf1fb2-d785-4dbf-bd95-ae255f19f38d	0	84e2b2dd-38bc-42c4-9e9b-cbfd8fcb002f	SERVICE	MIRROR	Side mirror glass replacement	1.000	9900	t	GST	500	9900	495	10395
cb5eff9c-0d66-420e-a712-a07ae9cef558	91de8e99-37f1-4dad-9c80-689e10bc0eae	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
533cf023-cf4d-4c4a-ab9c-1592b71873e9	91de8e99-37f1-4dad-9c80-689e10bc0eae	1	28343583-7ddb-4a51-b04a-4579e1e8033a	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	1.000	2000	t	GST	500	2000	100	2100
f04e6760-1738-403f-b1a2-a236467ec065	e4eccd0b-ae9f-4bea-819a-6a6829c60d91	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
96b7794e-1305-4a7f-aa63-9a62a149b383	ceb54f52-9d74-4b56-86df-f271be171456	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
67a88c73-4719-4eb2-8d39-48b272d03d9f	ceb54f52-9d74-4b56-86df-f271be171456	1	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
bf1df6f8-f37c-4683-8c52-f8dabb7e8fcc	ceb54f52-9d74-4b56-86df-f271be171456	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
44ea8816-451b-421d-b808-8af320eae4d2	ceb54f52-9d74-4b56-86df-f271be171456	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
5d6d439d-d88a-4693-885c-39081fc78394	e2edae23-6168-486d-b86f-8e4cdaa02d9d	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
25377942-9f58-4deb-94c3-d7e1d2e0c339	e2edae23-6168-486d-b86f-8e4cdaa02d9d	1	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	PART	GD-WS-1001	Windshield - full-size pickup, acoustic	1.000	32900	t	GST	500	32900	1645	34545
53aeab6d-3ef9-4b5b-a39b-4c51be1c3fd7	e2edae23-6168-486d-b86f-8e4cdaa02d9d	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
bf63ed8d-6ed3-47fd-a9cc-6ebc28544630	e2edae23-6168-486d-b86f-8e4cdaa02d9d	3	a264d12e-e0dc-4004-8dbd-456a602a7afc	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	29900	t	GST	500	29900	1495	31395
9e1e6637-7348-4d85-b1a6-86ca0972e4ea	e2edae23-6168-486d-b86f-8e4cdaa02d9d	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
7c83bdfe-38e2-4154-802d-9a0da6df599b	ad823400-61d1-4929-ba47-12d4df5ce747	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5310	t	GST	500	5310	266	5576
9cbe51d7-e4d1-47ee-93b7-596b883e497a	ad823400-61d1-4929-ba47-12d4df5ce747	1	28343583-7ddb-4a51-b04a-4579e1e8033a	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	3.000	1800	t	GST	500	5400	270	5670
db394afd-e268-4f4b-91e2-b6ad8817ea6c	25446034-bdf6-4173-83e5-98e451b64a7f	0	db1bdab1-bdbc-4bcd-97a7-4d671106055f	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	76415	t	GST	500	76415	3821	80236
2576e4a0-4043-4581-a080-8f153f0c2bdd	25446034-bdf6-4173-83e5-98e451b64a7f	1	e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
939350a7-b826-4276-bb2f-e49d15d8d19a	25446034-bdf6-4173-83e5-98e451b64a7f	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
a239c847-c854-4735-861e-4953581e1040	25446034-bdf6-4173-83e5-98e451b64a7f	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
e20f482b-aecc-4838-aa27-910131b72fe4	ef8a7e30-d091-4085-ac60-61272eb1d44e	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
b1d452dc-8d73-4422-bc18-9ea821ec3bb5	ef8a7e30-d091-4085-ac60-61272eb1d44e	1	4fabb643-b011-4861-8025-9fb255d0ef3e	PART	GD-WS-1006	Windshield - heads-up display, acoustic	1.000	74900	t	GST	500	74900	3745	78645
dbb8264f-803e-41ce-8d95-ab7426fb0629	ef8a7e30-d091-4085-ac60-61272eb1d44e	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
db0ac272-9619-46ba-8473-5e07ab205230	ef8a7e30-d091-4085-ac60-61272eb1d44e	3	a264d12e-e0dc-4004-8dbd-456a602a7afc	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	29900	t	GST	500	29900	1495	31395
6adeac1c-45e1-416c-b107-fb5a8196d61e	ef8a7e30-d091-4085-ac60-61272eb1d44e	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
1b1d0661-bdf2-4329-ac9e-da362df0bbb9	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	46665	t	GST	500	46665	2333	48998
c7196dac-231b-4336-8b6c-0dd8b76ce3a3	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	1	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
00c73cf3-4608-4b02-9c3a-b12ae9c25348	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
8dd1bc4e-ca9f-4c64-8356-df345b246134	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
d6dd5f1c-e8f9-4f82-a7e8-a21bd218fe75	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	35010	t	GST	500	35010	1751	36761
d702ad97-d748-4b9a-af61-d5f342f5e566	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	1	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
fafa62b3-41bc-43a4-8b91-872d2498d4ca	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
67fc64f3-ae66-4797-bced-721e81b64ccd	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1350	t	GST	500	1350	68	1418
c981ada2-d921-4b76-8c09-ef402cafcc88	1794279f-2dba-4027-84ed-3e753a936d0e	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	35010	t	GST	500	35010	1751	36761
237e81b6-83c5-4147-a66e-cc3c7b43101e	1794279f-2dba-4027-84ed-3e753a936d0e	1	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
f79dd95f-1511-4566-bdc9-a70bd07fb54c	1794279f-2dba-4027-84ed-3e753a936d0e	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
4d688a6a-e7b3-4a34-91fd-66202c926525	1794279f-2dba-4027-84ed-3e753a936d0e	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	17910	t	GST	500	17910	896	18806
69e00c3d-e5ca-44af-ac5a-cc327bdd056a	1794279f-2dba-4027-84ed-3e753a936d0e	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1350	t	GST	500	1350	68	1418
8b447b58-fba6-4376-9f0b-c169027da9e3	4dba7a4c-21b7-45df-8156-f466c0f9db2f	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	35010	t	GST	500	35010	1751	36761
e211308d-bb4e-420a-9498-8805ae6f6419	4dba7a4c-21b7-45df-8156-f466c0f9db2f	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
ede58db6-5779-480e-b6b8-d674c3e3e73f	4dba7a4c-21b7-45df-8156-f466c0f9db2f	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
c5cd8158-5ad8-4851-911f-7c4b914c8263	4dba7a4c-21b7-45df-8156-f466c0f9db2f	3	a264d12e-e0dc-4004-8dbd-456a602a7afc	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	26910	t	GST	500	26910	1346	28256
e7299ed7-399b-42ac-b3e0-657fca14abd2	4dba7a4c-21b7-45df-8156-f466c0f9db2f	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1350	t	GST	500	1350	68	1418
af875798-8023-49b4-aff5-315cb7aa9e7b	69eacfb1-0ef1-4e24-8eed-645cdcc0696f	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
c18f884d-2850-4fe2-b217-53942c0b4cee	69eacfb1-0ef1-4e24-8eed-645cdcc0696f	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
58bc89ec-bd1d-459c-afe2-74dc17ac2252	69eacfb1-0ef1-4e24-8eed-645cdcc0696f	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
a68e213b-316c-453d-9135-60db81c51b01	69eacfb1-0ef1-4e24-8eed-645cdcc0696f	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
f67a8928-ff6f-4ce7-9d90-d44829630ac0	58662fdc-372a-4e68-bed6-45596eae630a	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5015	t	GST	500	5015	251	5266
8229a49b-b06d-40f3-b410-3420cf6a710a	58662fdc-372a-4e68-bed6-45596eae630a	1	28343583-7ddb-4a51-b04a-4579e1e8033a	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	2.000	1700	t	GST	500	3400	170	3570
0ddabfd5-9d6c-4b5c-b77a-77730efe9e68	e62845a0-5327-4aa8-b1cb-91aa65a11dd8	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	33065	t	GST	500	33065	1653	34718
9d4ec58e-0bbf-49fa-abb1-00aa95cc5ea3	e62845a0-5327-4aa8-b1cb-91aa65a11dd8	1	4fabb643-b011-4861-8025-9fb255d0ef3e	PART	GD-WS-1006	Windshield - heads-up display, acoustic	1.000	74900	t	GST	500	74900	3745	78645
6215ae25-b86e-4a8a-933a-ebe9f8aa28ab	e62845a0-5327-4aa8-b1cb-91aa65a11dd8	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
a0e609e5-e3e3-465e-8a4e-c81a41291bbf	e62845a0-5327-4aa8-b1cb-91aa65a11dd8	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
ef0c74ec-8878-460e-aecd-7e1b95ee3286	a847dec3-7e0c-49de-80c3-453e1429c004	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	33065	t	GST	500	33065	1653	34718
be4564d1-a504-4527-acd4-66ff806283ee	a847dec3-7e0c-49de-80c3-453e1429c004	1	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
16437011-b803-4fd6-8b66-6a87fbd61af5	a847dec3-7e0c-49de-80c3-453e1429c004	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
fd15a7c7-fb2e-431b-a4dd-4e47f41f00a9	a847dec3-7e0c-49de-80c3-453e1429c004	3	a264d12e-e0dc-4004-8dbd-456a602a7afc	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	25415	t	GST	500	25415	1271	26686
b21c7984-a39b-4131-9cb9-7dacf28b51ed	a847dec3-7e0c-49de-80c3-453e1429c004	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
ca9d57ab-ee8e-4a64-a7df-6eef9049206e	54b95399-d201-466c-aae3-2f2584a99f5d	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
169d8a39-10f3-4f4d-819d-650b4901f274	54b95399-d201-466c-aae3-2f2584a99f5d	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
dee20a4b-f4de-4bd5-b2ac-57c626c1d335	54b95399-d201-466c-aae3-2f2584a99f5d	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
27d95053-bea8-4f56-b82b-b6d86e2d705d	54b95399-d201-466c-aae3-2f2584a99f5d	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
45d39feb-6e91-43c5-adca-4192b8f37eaf	fd1b7b8d-a483-4886-b59c-65352d75779d	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	46665	t	GST	500	46665	2333	48998
88004191-7f95-4da4-a90d-ce5cae7ba117	fd1b7b8d-a483-4886-b59c-65352d75779d	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
7b39a415-4602-450a-b39e-8c2c4cf41a2f	fd1b7b8d-a483-4886-b59c-65352d75779d	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
91d8cf16-d403-454f-95e7-93e4751fc99a	fd1b7b8d-a483-4886-b59c-65352d75779d	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
74787d19-d171-42db-803c-03257c14c210	42dce331-6e1a-4e03-89f4-244016474732	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
c93c17aa-595f-4efe-a72f-f4f5c99dc825	42dce331-6e1a-4e03-89f4-244016474732	1	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	PART	GD-WS-1001	Windshield - full-size pickup, acoustic	1.000	32900	t	GST	500	32900	1645	34545
8a90ce33-5e5e-4e92-b384-75b3d071b702	42dce331-6e1a-4e03-89f4-244016474732	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
b4491a30-4a21-4dd8-bfa1-7c2a32dda842	42dce331-6e1a-4e03-89f4-244016474732	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
ef9c6b93-2242-429d-8ef9-43b6c68bd0ad	6c1676bc-d707-42b3-8889-89a00294ee3a	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
bc92b4e6-5012-4b65-93a7-b651973cd17b	6c1676bc-d707-42b3-8889-89a00294ee3a	1	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
9b0e61ac-45d0-407b-b37f-f5168355b5e8	6c1676bc-d707-42b3-8889-89a00294ee3a	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
82999588-975b-4051-8e84-4d114de2d7f0	6c1676bc-d707-42b3-8889-89a00294ee3a	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
71e677f0-6d52-4e7d-81a6-dd72b559359d	8fe13a80-341e-47bd-8c70-525a736c3135	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
388a1b05-5644-4c16-89d1-669e29e514ff	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	35010	t	GST	500	35010	1751	36761
bb31303b-47cd-423b-9c47-32c023b43abe	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	1	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
ef22647e-abce-42cb-bf52-797d8ed97f01	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
4b339be5-6cf0-4a15-b472-6cf941e752a6	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1350	t	GST	500	1350	68	1418
44445865-e776-40f8-974d-5b31a67f5648	dc11a5ef-8e00-4c15-a392-a690132670c1	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	33065	t	GST	500	33065	1653	34718
13f6825c-8c1d-4855-8e55-ad150ea0fe17	dc11a5ef-8e00-4c15-a392-a690132670c1	1	4fabb643-b011-4861-8025-9fb255d0ef3e	PART	GD-WS-1006	Windshield - heads-up display, acoustic	1.000	74900	t	GST	500	74900	3745	78645
d58736c9-8b7e-4e09-9b65-6e4867b35adf	dc11a5ef-8e00-4c15-a392-a690132670c1	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
7d2186bf-387c-436a-a979-0d773de02422	dc11a5ef-8e00-4c15-a392-a690132670c1	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
0ea6811d-b929-41b1-8931-91bb0ed829e7	1aa56061-762d-466d-9265-f13741345e0c	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
a300523e-d18b-40ee-ab00-08a991da3f74	1aa56061-762d-466d-9265-f13741345e0c	1	28343583-7ddb-4a51-b04a-4579e1e8033a	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	2.000	2000	t	GST	500	4000	200	4200
f5c5718d-f656-469c-a48a-180ebf1343e6	641e91e8-62b6-4218-96e9-8d14ada5c157	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	35010	t	GST	500	35010	1751	36761
ca855a20-601b-4e62-934e-eb5320990f0e	641e91e8-62b6-4218-96e9-8d14ada5c157	1	4fabb643-b011-4861-8025-9fb255d0ef3e	PART	GD-WS-1006	Windshield - heads-up display, acoustic	1.000	74900	t	GST	500	74900	3745	78645
89390495-ab25-4c5c-a20f-830972ca4ce8	641e91e8-62b6-4218-96e9-8d14ada5c157	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
a005494e-039f-410c-b6ad-4b008fcf45a7	641e91e8-62b6-4218-96e9-8d14ada5c157	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1350	t	GST	500	1350	68	1418
758a9747-8166-4252-8342-fa52447de14f	69c68664-5fe2-4777-9e39-8be5a779b618	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
0ec35d33-049c-400c-9aea-548c3bc45751	69c68664-5fe2-4777-9e39-8be5a779b618	1	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	PART	GD-WS-1001	Windshield - full-size pickup, acoustic	1.000	32900	t	GST	500	32900	1645	34545
1234068c-0832-41d6-9280-1d0aaa0308c2	69c68664-5fe2-4777-9e39-8be5a779b618	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
c693b20a-da15-4434-8e18-5afc6c05cb6f	69c68664-5fe2-4777-9e39-8be5a779b618	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
e3fc50d4-8403-4c30-ae1e-77d0496ca0b2	69c68664-5fe2-4777-9e39-8be5a779b618	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
125884eb-3a19-43ce-9f75-783724378472	a89e5544-5dc0-4373-9c5c-ea90f3206fb7	0	1aee4410-7dd5-47c8-b5b3-31abedc981d6	SERVICE	CRACK-6	Crack repair up to 6 inches	1.000	7565	t	GST	500	7565	378	7943
2b437981-92a3-439a-af6e-14694968a2ec	1b19baa9-df10-40ed-8fe7-b34432a47269	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
9381cfa2-194f-4ee0-98be-f799191c0994	9b9fea19-4cad-48b5-98b0-b64d3a94fcc7	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
4f543792-fdda-4033-819c-37f9f92f3cf7	9b9fea19-4cad-48b5-98b0-b64d3a94fcc7	1	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
40535884-d03f-457c-9305-8feb19cb85dc	9b9fea19-4cad-48b5-98b0-b64d3a94fcc7	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
061bdb57-3d37-461c-ad1c-44a60f4f4eea	9b9fea19-4cad-48b5-98b0-b64d3a94fcc7	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
eb5e3749-40d4-460a-b139-70c744530197	9b9fea19-4cad-48b5-98b0-b64d3a94fcc7	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
e7da2fcc-0c69-44e1-9552-c551658feb2c	6e7bf6ed-8cf1-46eb-8449-c70eb1837672	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
38716a3d-d025-4125-b281-e26d4e3787ed	695dd643-3b5d-46e9-b0a3-d4002071f2c5	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5310	t	GST	500	5310	266	5576
db3ebd2d-18a5-446f-82d4-a22e78bc2791	ba3836a7-7e72-4c7b-843b-ea8af5f88260	0	88d6cce6-8cf0-4d31-b888-c6fce7ffda6e	SERVICE	DOOR-GLASS	Door glass replacement	1.000	27900	t	GST	500	27900	1395	29295
9a2c6fe5-dab4-40b0-8014-22ab04366101	ba3836a7-7e72-4c7b-843b-ea8af5f88260	1	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
36173fad-7c6f-4277-b7bf-95e9af5ca59d	ba3836a7-7e72-4c7b-843b-ea8af5f88260	2	45092bc2-e1ac-41d6-8985-e8105bbf85e6	SERVICE	CLEANUP	Broken glass cleanup and vacuum	1.000	4900	t	GST	500	4900	245	5145
381c60c3-304e-40be-ac4c-5f46f3b60c68	415fcfdb-0b8f-46ed-b430-f65e3aab6096	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
9a078538-de18-4c9f-b60a-969e47a65f51	415fcfdb-0b8f-46ed-b430-f65e3aab6096	1	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
f41b92fd-a051-49b5-906d-94248c19248f	415fcfdb-0b8f-46ed-b430-f65e3aab6096	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
d0931041-5755-4533-94af-94f056831243	415fcfdb-0b8f-46ed-b430-f65e3aab6096	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
81477b98-988a-4603-b8e0-171d23b2c0b1	0684e79f-0b92-4866-8967-6890af22ad0c	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
4bcfd6a6-930a-4b45-9fa0-1b0644cbe53b	0684e79f-0b92-4866-8967-6890af22ad0c	1	e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
c8777e70-641c-4114-adf9-d6a70226b37c	0684e79f-0b92-4866-8967-6890af22ad0c	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
4b8a02c9-9955-4459-8311-abe1ed3fd05f	0684e79f-0b92-4866-8967-6890af22ad0c	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
8c226c2a-bdc1-43c0-b4cf-b66ad8992e35	20ca201f-35ef-4440-9563-9bc296ca06ea	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
9c94b47e-434b-45ff-8292-09a1480cead5	20ca201f-35ef-4440-9563-9bc296ca06ea	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
a5e6d97c-ec0a-47f6-98be-c9dcf61661dd	20ca201f-35ef-4440-9563-9bc296ca06ea	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
a4657337-3796-4cb8-8b95-fa75b29be664	20ca201f-35ef-4440-9563-9bc296ca06ea	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
a8d73b4a-44c7-4243-8203-3ef9626056fd	20273d4b-da50-41b8-a048-e07038ecddaa	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
7edf5d61-99f8-4856-aa4f-3ddbfb409f6e	20273d4b-da50-41b8-a048-e07038ecddaa	1	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	PART	GD-WS-1003	Windshield - compact SUV, rain sensor	1.000	37900	t	GST	500	37900	1895	39795
653f56e0-4845-44a9-9245-5a35b1d18aff	20273d4b-da50-41b8-a048-e07038ecddaa	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
52b1d0b9-21fe-4216-88e0-20256d13954a	20273d4b-da50-41b8-a048-e07038ecddaa	3	a264d12e-e0dc-4004-8dbd-456a602a7afc	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	29900	t	GST	500	29900	1495	31395
efa848c4-e5c1-4af5-8eaf-b2705bf6eea1	20273d4b-da50-41b8-a048-e07038ecddaa	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
3647a80e-14ab-4794-8911-7695fe1ba080	6cb70a7e-cb11-446a-8993-96065a149b2f	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
4db221d2-d7b9-487a-a5ae-314f13cb3dd0	6cb70a7e-cb11-446a-8993-96065a149b2f	1	28343583-7ddb-4a51-b04a-4579e1e8033a	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	1.000	2000	t	GST	500	2000	100	2100
df0ff406-12fa-4d03-9192-a6f161234eb1	44ee4abf-0435-4efa-a021-7be329fad059	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
411c780f-3b0c-4b25-b750-bbd1c79bd902	44ee4abf-0435-4efa-a021-7be329fad059	1	28343583-7ddb-4a51-b04a-4579e1e8033a	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	1.000	2000	t	GST	500	2000	100	2100
5cde92ed-0048-470a-ae52-65fc2e578230	8714bf55-fbaa-47f4-9737-cefb460f6771	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
e40e677d-b108-4f23-9570-1b88d4a61af0	8714bf55-fbaa-47f4-9737-cefb460f6771	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
946b138e-a3c6-4112-95c1-ceef80020a8e	8714bf55-fbaa-47f4-9737-cefb460f6771	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
768e3903-d230-4242-bb54-faadbfddc3c9	8714bf55-fbaa-47f4-9737-cefb460f6771	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
9bc1bc9f-277b-4381-8b57-fa11c302eeda	f7d44722-f10f-4ac3-8efd-28a38e7a75e8	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
ae2b1594-e39f-4948-a101-edab7065fc02	17bb1716-953b-4c56-8b04-6f89ca82be92	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
aabdddc5-19b1-42d3-a1c5-c3673d0e63d6	17bb1716-953b-4c56-8b04-6f89ca82be92	1	28343583-7ddb-4a51-b04a-4579e1e8033a	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	2.000	2000	t	GST	500	4000	200	4200
59041e8e-73ad-4c05-92db-28dd768933c9	35f7e12b-3b18-424a-9394-0db772768e33	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
459be554-d0b1-468a-86ab-7b3c738351be	35f7e12b-3b18-424a-9394-0db772768e33	1	28343583-7ddb-4a51-b04a-4579e1e8033a	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	2.000	2000	t	GST	500	4000	200	4200
37d3bf92-cf2a-4737-8d8f-368cbcd5ccde	f89fb1e2-f88f-4ee9-92b7-b9c2f8a64065	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
e9279190-b43a-4209-96bc-b339b82b9f81	f89fb1e2-f88f-4ee9-92b7-b9c2f8a64065	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
ca31cb69-e7bc-4014-bc78-0c5071050534	f89fb1e2-f88f-4ee9-92b7-b9c2f8a64065	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
093dddda-75bb-4727-b621-63d7d4d47020	f89fb1e2-f88f-4ee9-92b7-b9c2f8a64065	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
c8668676-3ba2-456c-833b-ba04d707ef07	6560c25c-d5b6-4be9-a64f-eace4f944e1f	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	46665	t	GST	500	46665	2333	48998
a10e5706-7571-4164-87d4-97d66c109e48	6560c25c-d5b6-4be9-a64f-eace4f944e1f	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
c4a2f041-4ea5-4b51-a4aa-e857cc2848a5	6560c25c-d5b6-4be9-a64f-eace4f944e1f	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
bdd9780f-c800-4924-8048-938bcd07a58d	6560c25c-d5b6-4be9-a64f-eace4f944e1f	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	16915	t	GST	500	16915	846	17761
107c230e-b248-4b7c-85f7-62738c4fceba	6560c25c-d5b6-4be9-a64f-eace4f944e1f	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
15157c6c-efb4-4f33-819f-a00490f704f4	8d79d566-0ea8-4004-a84f-b78c5530b524	0	88d6cce6-8cf0-4d31-b888-c6fce7ffda6e	SERVICE	DOOR-GLASS	Door glass replacement	1.000	25110	t	GST	500	25110	1256	26366
7a5d504a-e8fc-4e20-9436-7b586757af63	8d79d566-0ea8-4004-a84f-b78c5530b524	1	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
b8309f20-d6e0-4ddc-8c30-6a863036643f	8d79d566-0ea8-4004-a84f-b78c5530b524	2	45092bc2-e1ac-41d6-8985-e8105bbf85e6	SERVICE	CLEANUP	Broken glass cleanup and vacuum	1.000	4410	t	GST	500	4410	221	4631
1b4c49f7-6c8d-4e06-bce4-21938df29406	8993b071-ccf5-49b9-aed5-38529bd49b41	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	54900	t	GST	500	54900	2745	57645
8d386828-d54d-4f63-b4ba-cd90675cf72a	8993b071-ccf5-49b9-aed5-38529bd49b41	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
c6decb84-0203-4fac-9941-81d947ab0480	8993b071-ccf5-49b9-aed5-38529bd49b41	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
771a1925-89d3-4367-93a1-6be6362a6200	8993b071-ccf5-49b9-aed5-38529bd49b41	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
b3118296-fcad-40e2-bd4d-678a244115cd	8993b071-ccf5-49b9-aed5-38529bd49b41	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
d8ca7fc1-9804-4c06-b6c8-a47c7d6b6bb5	a55b6a38-5a38-4d42-af92-be41267406c7	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
722b7048-4aed-4537-b151-b03f761000ff	a55b6a38-5a38-4d42-af92-be41267406c7	1	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
d8ec5974-786d-4a08-b33e-c262cdbe9ab6	a55b6a38-5a38-4d42-af92-be41267406c7	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
6d29cac4-de67-4447-8734-c2736c5ef5be	a55b6a38-5a38-4d42-af92-be41267406c7	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	19900	t	GST	500	19900	995	20895
60d15c1a-f3be-4433-a734-eb6835a8268f	a55b6a38-5a38-4d42-af92-be41267406c7	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
ae08cd1c-4960-48ae-9f87-e0132c770ae2	7ae0dfa2-b699-4151-8123-7402a022ebb2	0	db1bdab1-bdbc-4bcd-97a7-4d671106055f	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	89900	t	GST	500	89900	4495	94395
4a8cd91a-6d7d-473e-aa06-cbd0c356ca91	7ae0dfa2-b699-4151-8123-7402a022ebb2	1	ad622377-2c57-4d83-bd9f-50d7aebbc153	PART	GD-WS-1002	Windshield - full-size pickup, camera bracket	1.000	41900	t	GST	500	41900	2095	43995
385c8d96-ef51-41f9-921a-5ad52fbc7aaf	7ae0dfa2-b699-4151-8123-7402a022ebb2	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
39e07f78-13d5-4a0c-9daf-ea20c1e082b8	7ae0dfa2-b699-4151-8123-7402a022ebb2	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
290f7afa-7168-4310-b1c5-47e729f09b92	4f23f717-39ec-458f-b72c-629662db32e5	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
a6e63d47-3f43-4212-b72d-af742ea0e993	2438e5b5-4c52-406a-bd29-1aede485d28c	0	1e3d2447-4eb6-4065-9086-3a32a6e01e82	SERVICE	BACK-GLASS	Back glass replacement	1.000	40410	t	GST	500	40410	2021	42431
b805ea61-6915-48fc-b72f-eb21ca140534	2438e5b5-4c52-406a-bd29-1aede485d28c	1	6593d793-3b89-4783-96ad-061a875073f7	PART	GD-BG-3001	Back glass - pickup, sliding, heated	1.000	39900	t	GST	500	39900	1995	41895
23dd2308-b35a-4dd9-ad22-fe5e1c8fbc1e	76689bf0-7c7f-43b6-b9f0-a0a46838b877	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	46665	t	GST	500	46665	2333	48998
8c8c6c9a-a4a4-4737-9a3b-df7c7a708f04	76689bf0-7c7f-43b6-b9f0-a0a46838b877	1	e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
00bd3128-e435-47e2-9799-9451fd0a6a85	76689bf0-7c7f-43b6-b9f0-a0a46838b877	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
9f6a6b73-5d9e-4a34-8b38-ca749d38b210	76689bf0-7c7f-43b6-b9f0-a0a46838b877	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	16915	t	GST	500	16915	846	17761
7781faac-391e-4866-a80e-1694faa5d1ef	76689bf0-7c7f-43b6-b9f0-a0a46838b877	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1275	t	GST	500	1275	64	1339
0970de16-78d1-4a3a-bca4-1bd3c541d17c	27b47456-a1ee-4d85-9bfa-ed6e0b880fcf	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	35010	t	GST	500	35010	1751	36761
64605735-1d1b-4b57-bb92-64af6a1b9ee2	27b47456-a1ee-4d85-9bfa-ed6e0b880fcf	1	e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
8c0db385-c846-48ca-9e93-f13b7a50de75	27b47456-a1ee-4d85-9bfa-ed6e0b880fcf	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
a71cc329-3af9-4929-a1c2-f3d5b3de2d83	27b47456-a1ee-4d85-9bfa-ed6e0b880fcf	3	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1350	t	GST	500	1350	68	1418
343ca74f-167e-4ccf-a16d-b9d749fa5017	f12b0197-5016-4d85-9f89-14ad134fa3b9	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	35010	t	GST	500	35010	1751	36761
b15e8ec5-e4eb-48e1-8e73-85167b6f83f5	f12b0197-5016-4d85-9f89-14ad134fa3b9	1	4fabb643-b011-4861-8025-9fb255d0ef3e	PART	GD-WS-1006	Windshield - heads-up display, acoustic	1.000	74900	t	GST	500	74900	3745	78645
94d2897b-6446-40f6-829f-42dd753540c4	f12b0197-5016-4d85-9f89-14ad134fa3b9	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
ef8fda6b-f515-4e4e-9ddb-80e296a2b6a5	f12b0197-5016-4d85-9f89-14ad134fa3b9	3	cb423a4c-1cfd-4062-96eb-387bcdd5802b	SERVICE	ADAS-DYNAMIC	Forward camera calibration - dynamic	1.000	17910	t	GST	500	17910	896	18806
7ba7256b-5f68-469b-aad4-531add72b959	f12b0197-5016-4d85-9f89-14ad134fa3b9	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1350	t	GST	500	1350	68	1418
66a509ff-1744-4ce3-8989-9428b00443c9	8e59e46e-0941-413f-a1b1-d3baf7f92d75	0	db1bdab1-bdbc-4bcd-97a7-4d671106055f	SERVICE	WS-HUD	Windshield replacement - heads-up display	1.000	89900	t	GST	500	89900	4495	94395
84eb7711-e87b-4c26-aa66-07c68c0461ff	8e59e46e-0941-413f-a1b1-d3baf7f92d75	1	e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
89414ff5-ed40-4dbb-b89c-6a35508fb45a	8e59e46e-0941-413f-a1b1-d3baf7f92d75	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
157f465f-8844-417d-ae97-48ab66339033	8e59e46e-0941-413f-a1b1-d3baf7f92d75	3	a264d12e-e0dc-4004-8dbd-456a602a7afc	SERVICE	ADAS-STATIC	Forward camera calibration - static	1.000	29900	t	GST	500	29900	1495	31395
104f6d38-bed7-4a93-b478-5336cba3eaca	8e59e46e-0941-413f-a1b1-d3baf7f92d75	4	25100e5c-9114-427e-94df-9b475965bc52	SERVICE	DISPOSAL	Glass disposal fee	1.000	1500	t	GST	500	1500	75	1575
d7c9cf59-f4f8-4047-a15b-a14c10488d50	0cb27d54-2d9d-4368-b737-1903d9d0cffe	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
355f38a9-f6fd-4450-9440-8eb38b82bf27	a65a38bc-ae47-4317-bc4a-5d6b4ab9fa8a	0	1aee4410-7dd5-47c8-b5b3-31abedc981d6	SERVICE	CRACK-6	Crack repair up to 6 inches	1.000	8900	t	GST	500	8900	445	9345
ba5a4e60-5c14-4908-bc95-cd6ca88980b9	861bef3f-6c54-4cec-9e4a-8e562964ba37	0	1e3d2447-4eb6-4065-9086-3a32a6e01e82	SERVICE	BACK-GLASS	Back glass replacement	1.000	44900	t	GST	500	44900	2245	47145
63b5ee1c-a0d9-409d-8c07-fe5abe5f2fad	861bef3f-6c54-4cec-9e4a-8e562964ba37	1	6593d793-3b89-4783-96ad-061a875073f7	PART	GD-BG-3001	Back glass - pickup, sliding, heated	1.000	39900	t	GST	500	39900	1995	41895
6666d3e6-7c54-472b-a9f8-64795579e073	762cb52e-3a05-41c1-8d46-9dbab7b3d689	0	6593d793-3b89-4783-96ad-061a875073f7	PART	GD-BG-3001	Back glass - pickup, sliding, heated	2.000	39900	t	GST	500	79800	3990	83790
255c06f9-819b-4f91-8b43-4dbf5b508bc7	f8b7fb38-d02e-4597-a30f-6b9b84b0ed7e	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	2.000	33065	t	GST	500	66130	3307	69437
edb65c69-a7df-47b8-b9c6-a9a7182e3cd1	fc5f65fa-7ea6-4355-aa58-3e0f2ff49476	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	2.000	33065	t	GST	500	66130	3307	69437
b9f51fd4-9c99-4a84-8814-ee851a912e5f	5f4094fe-b436-40dd-917b-3edee1055393	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	2.000	33065	t	GST	500	66130	3307	69437
70bd595a-a10b-4911-9364-48472a342b7b	6f77598e-cbae-479a-9b9c-f678cfe4f8b3	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	2.000	33065	t	GST	500	66130	3307	69437
725bb614-fcad-493c-8cf1-4c05ff56cf9a	2da3c253-4a58-4201-8ec1-ee698abb8fcc	0	\N	SERVICE	\N	Rock chip repair (e2e)	1.000	5900	t	GST	500	5900	295	6195
a48993ba-9622-4039-880e-4d0d330e3633	aed23fd1-03fb-4a4f-b655-1def72e67a7a	0	\N	SERVICE	\N	Rock chip repair (e2e)	1.000	5900	t	GST	500	5900	295	6195
a2629a5a-2085-437a-9be4-96e7b0f24100	80ecbf83-bef2-4d38-a472-a0c6d90c43c0	0	\N	SERVICE	\N	Rock chip repair (e2e)	1.000	5900	t	GST	500	5900	295	6195
fd384105-6140-462f-817d-e10f7538fdf4	5db78731-6330-40fa-9eaf-af24f8b865dd	0	\N	SERVICE	\N	Rock chip repair (e2e)	1.000	5900	t	GST	500	5900	295	6195
2d2624ca-7433-43d1-9c04-d904465c01ca	e9a3438f-fbea-42ed-8c2b-6dc90379aa95	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	2.000	33065	t	GST	500	66130	3307	69437
6b180ff8-fa9c-473f-96b8-1b512019feeb	0ec7143f-6f56-47a2-82c1-5b5b5279848d	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	2.000	33065	t	GST	500	66130	3307	69437
5c876df9-9824-4d15-89e7-c16a98faa720	96c2a377-af03-4cfc-b426-2829bc508a5b	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
9114e944-c91a-445f-80ca-9b586ac0bc81	96c2a377-af03-4cfc-b426-2829bc508a5b	1	28343583-7ddb-4a51-b04a-4579e1e8033a	SERVICE	CHIP-ADD	Rock chip repair - each additional chip	1.000	2000	t	GST	500	2000	100	2100
39eb9568-ebc2-4963-90d2-274064d2ca38	29f92bbf-fd8f-45bf-9b60-671d4190d48e	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
88960e8c-89f2-44c6-868c-467fc96e1179	29f92bbf-fd8f-45bf-9b60-671d4190d48e	1	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	PART	GD-WS-1005	Windshield - cargo van	1.000	29900	t	GST	500	29900	1495	31395
292dae17-f17a-4b76-8222-b63124d96868	29f92bbf-fd8f-45bf-9b60-671d4190d48e	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
17332750-30a7-4bf6-b4d6-267736b01870	29f92bbf-fd8f-45bf-9b60-671d4190d48e	3	47c0c63f-379a-458a-9324-0795de6b5eda	PART	GD-MLD-4001	Windshield moulding kit	1.000	4500	t	GST	500	4500	225	4725
5ad7a32e-767d-4410-8611-75c0a29ac31a	8a0089fa-bce4-4587-81a2-f5613dd32330	0	1aee4410-7dd5-47c8-b5b3-31abedc981d6	SERVICE	CRACK-6	Crack repair up to 6 inches	1.000	8900	t	GST	500	8900	445	9345
a0b79295-f109-43cf-b3e6-7a4f30b787df	7c53f8ba-07a4-494e-898f-f43c00e02ad9	0	94cf570f-b6ca-4dce-9a7a-8b5bb014acb9	SERVICE	WS-STD	Windshield replacement - standard	1.000	38900	t	GST	500	38900	1945	40845
8442b31b-bf6b-4168-82a2-02e9b5370dc9	7c53f8ba-07a4-494e-898f-f43c00e02ad9	1	e6164b6e-c966-4b3e-b898-f21019b6e7b6	PART	GD-WS-1004	Windshield - mid-size sedan	1.000	24900	t	GST	500	24900	1245	26145
1ffca1ce-f69b-4e65-83b5-c394541d0c09	7c53f8ba-07a4-494e-898f-f43c00e02ad9	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
1db3355f-e9e2-4457-a73a-c950fb237485	2cac6eaa-d694-474b-9296-3f95454871e2	0	cdc3ddb9-fde7-419a-b6ef-de324763eec7	SERVICE	CHIP-1	Rock chip repair - first chip	1.000	5900	t	GST	500	5900	295	6195
905e477c-e2be-4067-8dc4-d8beff0817e7	6457487b-ce3b-404f-b467-4b11286cdf3f	0	0171402d-f44b-4431-bcd2-894ecd321f23	SERVICE	WS-SENSOR	Windshield replacement - rain/light sensor	1.000	46665	t	GST	500	46665	2333	48998
d4110ea7-3133-4528-883f-87a02dbf0c6b	6457487b-ce3b-404f-b467-4b11286cdf3f	1	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	PART	GD-WS-1001	Windshield - full-size pickup, acoustic	1.000	32900	t	GST	500	32900	1645	34545
e1476d1b-db1d-43f9-b733-2e63c955c826	6457487b-ce3b-404f-b467-4b11286cdf3f	2	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	PART	GD-URE-5001	Urethane adhesive kit	1.000	3500	t	GST	500	3500	175	3675
d8d3c74f-87fa-4f31-a7c6-8ee2cf1c99dd	6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	0	88d6cce6-8cf0-4d31-b888-c6fce7ffda6e	SERVICE	DOOR-GLASS	Door glass replacement	1.000	23715	t	GST	500	23715	1186	24901
3b68e12a-a2a7-4144-9559-817a7b355bcf	6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	1	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	PART	GD-DG-2001	Front door glass - pickup, driver side	1.000	18900	t	GST	500	18900	945	19845
4f8fff72-a54b-4b89-98a2-e30377f8bb69	4bf19422-e396-49fc-9298-55e9fe1c40c8	0	1e3d2447-4eb6-4065-9086-3a32a6e01e82	SERVICE	BACK-GLASS	Back glass replacement	1.000	40410	t	GST	500	40410	2021	42431
b95edf6f-7f7e-41be-b786-59978fa8c013	4bf19422-e396-49fc-9298-55e9fe1c40c8	1	6593d793-3b89-4783-96ad-061a875073f7	PART	GD-BG-3001	Back glass - pickup, sliding, heated	1.000	39900	t	GST	500	39900	1995	41895
0daaa922-abca-48db-a171-b9f719980b3f	357f71f5-6708-4f75-a28b-b1e871e887d9	0	273fcb54-3b26-4bb7-96f9-43a0954ebcb4	SERVICE	HEAVY-WS	Heavy equipment windshield install	1.000	55165	t	GST	500	55165	2758	57923
\.


--
-- Data for Name: job_notes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.job_notes (id, job_id, author_id, body, created_at, deleted_at) FROM stdin;
267292ab-adb0-4dee-80cf-7184cd4fa1a9	89b3a26d-8e4e-4ed4-992f-96e690f6e26f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	Chip near edge, advised replacement if it spreads.	2026-09-18 22:30:00+05:30	\N
87308b54-82e6-410a-9af2-770f4be9a7c8	62799683-0b95-4d2d-8b84-a9251f93da1a	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Dealer stock unit, keys at front desk.	2026-09-19 02:00:00+05:30	\N
1da12dc2-8de4-4753-8b2f-d448e00cf740	eda2ad2a-563c-4e3c-81de-7178f051adf7	560149fc-7114-4c5c-80ae-c686b0891c84	Dealer stock unit, keys at front desk.	2026-09-25 00:30:00+05:30	\N
b1d5c5cb-bfeb-4a5e-a758-31ed02d94cd3	25ffa61a-60a5-476f-b74f-21f03d58d467	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Customer will wait in lobby.	2026-10-07 01:30:00+05:30	\N
7c5b911a-f3dd-45f5-a892-2df4749fa9dd	f87ecdf9-27d4-403a-b16d-7966dbc0eb52	560149fc-7114-4c5c-80ae-c686b0891c84	Chip near edge, advised replacement if it spreads.	2026-10-08 21:30:00+05:30	\N
33986dd3-bf44-4ad5-ae82-5c8ffe16dd60	8bedc373-5d60-4bd9-abe1-4505c2d0c729	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Dealer stock unit, keys at front desk.	2026-10-09 22:00:00+05:30	\N
425a4765-d491-4a11-aadb-725252a5feed	5946509e-f88f-431b-9b40-0752cb627a5d	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Old moulding brittle, replaced.	2026-10-10 19:30:00+05:30	\N
26a2c835-bea3-4421-afa3-5cf1352a6c69	7d98a213-e69b-4aaf-beea-ed5a4d003274	560149fc-7114-4c5c-80ae-c686b0891c84	Dealer stock unit, keys at front desk.	2026-10-17 03:00:00+05:30	\N
0239c202-03d7-4ca5-9df7-0864999aaf0b	ec340473-8c04-4d15-a597-d4548bfb0052	90fb1064-4fbb-4643-aaa1-0cac63b33b64	Chip near edge, advised replacement if it spreads.	2026-10-19 22:00:00+05:30	\N
c457de34-20ce-4124-b4ed-d0f852bd0887	9ae55224-39e0-42cf-b67d-f69643bf565a	560149fc-7114-4c5c-80ae-c686b0891c84	Calibration completed, printout in file.	2026-10-21 02:00:00+05:30	\N
e489ad85-dfc9-4475-b615-82c15bf99ac4	a2e67927-2e37-4e68-8db9-cbe356df9f49	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Customer will wait in lobby.	2026-10-22 20:00:00+05:30	\N
bfc348bd-9eed-441f-be20-68275a79c198	45c20def-fa1c-40e2-8e3e-664617fe81ef	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Customer will wait in lobby.	2026-11-03 02:30:00+05:30	\N
f0902628-2d77-4ca0-8d76-ef6ef2627fa1	f2553322-10c2-4cff-8a37-7211aa0704d8	90fb1064-4fbb-4643-aaa1-0cac63b33b64	Old moulding brittle, replaced.	2026-11-10 03:30:00+05:30	\N
9e376286-288b-4dee-9de7-51483e14e198	4fe26398-82bc-4255-bfd9-ae499a32c1a5	560149fc-7114-4c5c-80ae-c686b0891c84	Old moulding brittle, replaced.	2026-11-10 00:30:00+05:30	\N
f86e7239-e8c4-4602-9e61-e0f69a6f99ca	8ad70402-b028-4137-b69c-cd44b453af18	90fb1064-4fbb-4643-aaa1-0cac63b33b64	Dealer stock unit, keys at front desk.	2026-11-13 01:00:00+05:30	\N
85019ae7-0ca4-48b3-96ce-6ed170f39388	92ccf081-4696-42da-87c2-11285f19ba8a	90fb1064-4fbb-4643-aaa1-0cac63b33b64	Dealer stock unit, keys at front desk.	2026-11-14 03:30:00+05:30	\N
e74a580e-46ed-4f3e-adb4-3e5d0c2240c2	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	560149fc-7114-4c5c-80ae-c686b0891c84	Old moulding brittle, replaced.	2026-11-16 23:00:00+05:30	\N
8ff006b6-9e55-4453-8f30-9ad32e65c67d	e4eccd0b-ae9f-4bea-819a-6a6829c60d91	90fb1064-4fbb-4643-aaa1-0cac63b33b64	Chip near edge, advised replacement if it spreads.	2026-11-23 23:00:00+05:30	\N
cb5aa976-036c-4e3f-86ab-b97cc284039f	ad823400-61d1-4929-ba47-12d4df5ce747	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Calibration completed, printout in file.	2026-11-26 04:00:00+05:30	\N
6f06302a-05e1-4417-ab47-4d2231d85c55	ef8a7e30-d091-4085-ac60-61272eb1d44e	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Chip near edge, advised replacement if it spreads.	2026-11-26 02:00:00+05:30	\N
b25bc29f-f3b1-4cab-986b-6d49eee88215	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	90fb1064-4fbb-4643-aaa1-0cac63b33b64	Customer will wait in lobby.	2026-11-27 04:00:00+05:30	\N
f497fc5e-d73e-4e0e-8b3a-426bf72c66ad	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Chip near edge, advised replacement if it spreads.	2026-11-27 02:30:00+05:30	\N
60b27aa2-9c14-418c-9b72-a33ba50b30fc	4dba7a4c-21b7-45df-8156-f466c0f9db2f	560149fc-7114-4c5c-80ae-c686b0891c84	Chip near edge, advised replacement if it spreads.	2026-11-27 21:00:00+05:30	\N
3980517d-d899-4db7-ad73-0add0a76dcc1	e62845a0-5327-4aa8-b1cb-91aa65a11dd8	90fb1064-4fbb-4643-aaa1-0cac63b33b64	Old moulding brittle, replaced.	2026-12-01 00:00:00+05:30	\N
d6b2e485-3538-4ea0-b281-ebd574218854	fd1b7b8d-a483-4886-b59c-65352d75779d	90fb1064-4fbb-4643-aaa1-0cac63b33b64	Customer will wait in lobby.	2026-11-30 20:30:00+05:30	\N
221e1274-7d4e-4013-bb22-04c50d2ea67f	9b9fea19-4cad-48b5-98b0-b64d3a94fcc7	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Customer will wait in lobby.	2026-12-04 03:30:00+05:30	\N
aa060807-e270-47dd-afa5-fb6bef4885f5	0684e79f-0b92-4866-8967-6890af22ad0c	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Chip near edge, advised replacement if it spreads.	2026-12-06 01:00:00+05:30	\N
7bab62de-c215-4064-9eb9-762ee6f81dcf	6cb70a7e-cb11-446a-8993-96065a149b2f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	Dealer stock unit, keys at front desk.	2026-12-08 04:00:00+05:30	\N
839bb589-e582-4914-a2c6-bea6ba487f74	f7d44722-f10f-4ac3-8efd-28a38e7a75e8	90fb1064-4fbb-4643-aaa1-0cac63b33b64	Dealer stock unit, keys at front desk.	2026-12-09 02:30:00+05:30	\N
e386040b-cf02-4edd-ab33-cd086cb43e3f	17bb1716-953b-4c56-8b04-6f89ca82be92	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Calibration completed, printout in file.	2026-12-09 00:30:00+05:30	\N
da7f63b8-3a4e-4e61-a8e6-ec03094e2bf4	8993b071-ccf5-49b9-aed5-38529bd49b41	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Customer will wait in lobby.	2026-12-12 03:00:00+05:30	\N
4f630f76-cf27-4bcb-9906-f47a739c3e41	4f23f717-39ec-458f-b72c-629662db32e5	90fb1064-4fbb-4643-aaa1-0cac63b33b64	Old moulding brittle, replaced.	2026-12-12 21:00:00+05:30	\N
27307396-ba84-4879-887c-df6230a3c458	2438e5b5-4c52-406a-bd29-1aede485d28c	90fb1064-4fbb-4643-aaa1-0cac63b33b64	Customer will wait in lobby.	2026-12-14 21:00:00+05:30	\N
681ad0af-7627-447e-96bd-0dbc7ef26c4c	27b47456-a1ee-4d85-9bfa-ed6e0b880fcf	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Old moulding brittle, replaced.	2026-12-15 02:00:00+05:30	\N
8af6ab23-80a8-43d0-be6d-57a62b0667c9	f12b0197-5016-4d85-9f89-14ad134fa3b9	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Old moulding brittle, replaced.	2026-12-14 21:00:00+05:30	\N
6f83d2b1-25fb-4f23-b89a-9a73c872d035	0cb27d54-2d9d-4368-b737-1903d9d0cffe	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Old moulding brittle, replaced.	2026-12-15 21:00:00+05:30	\N
aa0d017b-c323-41ef-923b-28acdcc240a5	a65a38bc-ae47-4317-bc4a-5d6b4ab9fa8a	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	Chip near edge, advised replacement if it spreads.	2026-12-15 21:00:00+05:30	\N
b3c02967-ae4f-41a1-9447-ea17a34c38cb	f8b7fb38-d02e-4597-a30f-6b9b84b0ed7e	560149fc-7114-4c5c-80ae-c686b0891c84	Old glass cracked on removal	2026-12-09 15:49:51.549+05:30	\N
67c534f1-f1ee-44d8-878f-dcb5c9377f9a	fc5f65fa-7ea6-4355-aa58-3e0f2ff49476	560149fc-7114-4c5c-80ae-c686b0891c84	Old glass cracked on removal	2026-12-09 15:50:00.81+05:30	\N
43337d42-fad8-466c-99cf-3e360a74a26b	5f4094fe-b436-40dd-917b-3edee1055393	560149fc-7114-4c5c-80ae-c686b0891c84	Old glass cracked on removal	2026-12-09 15:50:30.398+05:30	\N
8faf9180-5a66-4c55-83ff-f886c9be00d5	6f77598e-cbae-479a-9b9c-f678cfe4f8b3	560149fc-7114-4c5c-80ae-c686b0891c84	Old glass cracked on removal	2026-12-09 15:51:24.772+05:30	\N
5610e8a5-d3a5-47eb-b0b3-a2fb67673b66	0ec7143f-6f56-47a2-82c1-5b5b5279848d	560149fc-7114-4c5c-80ae-c686b0891c84	Old glass cracked on removal	2026-12-16 16:09:31.021+05:30	\N
b7840bcf-6e46-413c-911c-2bf0cd398851	e9a3438f-fbea-42ed-8c2b-6dc90379aa95	560149fc-7114-4c5c-80ae-c686b0891c84	Old glass cracked on removal	2026-12-16 16:09:31.674+05:30	\N
\.


--
-- Data for Name: job_photos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.job_photos (id, job_id, storage_key, file_name, mime_type, size_bytes, caption, uploaded_by_id, created_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: job_status_changes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.job_status_changes (id, job_id, from_status, to_status, reason, changed_by_id, changed_at) FROM stdin;
825b91e4-db45-4789-9d9c-2ff01ebb1337	89b3a26d-8e4e-4ed4-992f-96e690f6e26f	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-08 20:30:00+05:30
a4194331-dd43-4cf4-b182-67717c1ca8fd	89b3a26d-8e4e-4ed4-992f-96e690f6e26f	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-08 20:30:00+05:30
66234e9f-767f-497b-863d-d105563475cd	89b3a26d-8e4e-4ed4-992f-96e690f6e26f	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-18 22:30:00+05:30
3c5b2b62-c05f-40a6-9190-3c28cf0f5955	89b3a26d-8e4e-4ed4-992f-96e690f6e26f	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-18 22:30:00+05:30
7143054a-7808-4773-a7ef-8a58ac85dacd	89b3a26d-8e4e-4ed4-992f-96e690f6e26f	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-18 22:30:00+05:30
9a1835e3-7c6a-452c-a723-904cbd124266	89b3a26d-8e4e-4ed4-992f-96e690f6e26f	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-18 22:30:00+05:30
b61d3e88-7ccf-499a-aaa3-5fb9264ef57a	62799683-0b95-4d2d-8b84-a9251f93da1a	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-09 20:30:00+05:30
ba70e20d-0c11-41e3-bc3f-b4780e881a3a	62799683-0b95-4d2d-8b84-a9251f93da1a	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-09 20:30:00+05:30
30651a64-a2de-44e3-9eae-3478e7a2906f	62799683-0b95-4d2d-8b84-a9251f93da1a	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-19 02:00:00+05:30
e99b4c0c-9993-46dd-8251-8a92340aae89	62799683-0b95-4d2d-8b84-a9251f93da1a	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-19 02:00:00+05:30
8ab3d655-6629-4aa7-aa51-f96ed09394f4	62799683-0b95-4d2d-8b84-a9251f93da1a	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-19 02:00:00+05:30
cae16ab9-2d04-4017-a074-5e177c4b0c77	62799683-0b95-4d2d-8b84-a9251f93da1a	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-19 02:00:00+05:30
7b4eee1b-f58d-43a5-bda8-9d4611e6a0a3	4357044d-576b-4198-9df9-d0bef1164f14	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-18 20:30:00+05:30
530c9d4c-ca6e-410c-9c45-919990282fa7	4357044d-576b-4198-9df9-d0bef1164f14	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-18 20:30:00+05:30
57d47bb2-dfaa-43e5-885d-6eab23817815	4357044d-576b-4198-9df9-d0bef1164f14	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-23 23:30:00+05:30
4b80856c-7cfb-4aad-91e6-1a9c568e0fd2	4357044d-576b-4198-9df9-d0bef1164f14	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-23 23:30:00+05:30
1e6aa4d9-6e6b-4539-832c-39b9c2535d3f	4357044d-576b-4198-9df9-d0bef1164f14	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-23 23:30:00+05:30
8251c9db-55a4-46b2-a7e0-de795e7f0921	4357044d-576b-4198-9df9-d0bef1164f14	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-23 23:30:00+05:30
c0ad42c6-db18-4e97-af6b-4b02fe58d98b	b56cea0a-e7db-4887-814b-64269f74a87a	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-21 20:30:00+05:30
2aee75b1-14a9-463e-887c-1893facda6d1	b56cea0a-e7db-4887-814b-64269f74a87a	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-21 20:30:00+05:30
7a125a76-0e8a-49c6-a5b7-46ea4079f5bc	b56cea0a-e7db-4887-814b-64269f74a87a	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-25 01:00:00+05:30
b3696fd0-a319-4adc-aa30-907d8d473982	b56cea0a-e7db-4887-814b-64269f74a87a	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-25 01:00:00+05:30
c066a0aa-00ac-4da5-9bf9-c30356cb0f5e	b56cea0a-e7db-4887-814b-64269f74a87a	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-25 01:00:00+05:30
47d6f215-6461-4e6b-81ba-50201c81e5cb	b56cea0a-e7db-4887-814b-64269f74a87a	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-25 01:00:00+05:30
dcb37848-366a-44fc-b6f2-65f76bc7e7b5	eda2ad2a-563c-4e3c-81de-7178f051adf7	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-20 20:30:00+05:30
839a9f84-4432-4259-ab55-632c893b755d	eda2ad2a-563c-4e3c-81de-7178f051adf7	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-20 20:30:00+05:30
e9a1f799-3601-48f4-b424-9487a628f2a9	eda2ad2a-563c-4e3c-81de-7178f051adf7	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-25 00:30:00+05:30
f984aee9-014c-496e-8e93-1b810152d0e2	eda2ad2a-563c-4e3c-81de-7178f051adf7	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-25 00:30:00+05:30
d8f14262-2af9-4f23-af08-b4096e816853	eda2ad2a-563c-4e3c-81de-7178f051adf7	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-25 00:30:00+05:30
a8c647ea-df84-4f8c-b9f7-34e263ce540e	eda2ad2a-563c-4e3c-81de-7178f051adf7	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-25 00:30:00+05:30
a71d8781-7164-4fd5-a937-920ea28c9120	04e942b4-ffcb-4a2e-8a5f-4403ed2dfc5f	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-19 20:30:00+05:30
49706a34-2bdb-43f5-861a-e11ab97472b8	04e942b4-ffcb-4a2e-8a5f-4403ed2dfc5f	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-19 20:30:00+05:30
5dc7c1ec-f2b5-4ff1-9a70-0305a6011964	04e942b4-ffcb-4a2e-8a5f-4403ed2dfc5f	SCHEDULED	CANCELLED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-24 22:30:00+05:30
a469168f-94b3-41e0-953c-c638ac3f0535	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-19 20:30:00+05:30
dd554c6f-6cf8-4c40-9014-e41f4658aa2a	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-19 20:30:00+05:30
9d2d2591-8dec-4587-bc61-90e50932d756	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-28 20:30:00+05:30
cc14e129-e6fb-4001-a2e0-21974b8ed0ac	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-28 20:30:00+05:30
d2000f89-6fbc-4fbb-bf84-9bbed6b6faa3	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-28 20:30:00+05:30
7ba64f6e-7747-4563-99b9-239692cfc8e6	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-28 20:30:00+05:30
398a79ad-84d2-4bfc-808e-004a10edc8cf	ce8ebe6c-e1c0-432b-965a-12759856e6a7	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-24 20:30:00+05:30
5ef06af9-c9f8-4c49-83b6-d1ca1f103dca	ce8ebe6c-e1c0-432b-965a-12759856e6a7	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-24 20:30:00+05:30
00a1e593-e220-4d1a-bcad-e65be9a4aeca	ce8ebe6c-e1c0-432b-965a-12759856e6a7	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-28 19:30:00+05:30
1f3bbd3b-c0cf-46ea-a247-cf979e1c7cdc	ce8ebe6c-e1c0-432b-965a-12759856e6a7	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-28 19:30:00+05:30
44ccadd6-9edb-42ce-8be3-272013db97a1	ce8ebe6c-e1c0-432b-965a-12759856e6a7	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-28 19:30:00+05:30
a18b356a-0551-4c3a-808c-e15213e9c8ab	ce8ebe6c-e1c0-432b-965a-12759856e6a7	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-28 19:30:00+05:30
fc2ff4a6-f333-40d5-bfa8-f5e0c6d84c75	d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-29 20:30:00+05:30
142c20c3-e871-45bc-a1b8-3a3471356cff	d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-29 20:30:00+05:30
464912ed-4038-44bb-8133-537e7e2a1a6d	d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-04 02:30:00+05:30
03a1ace5-6609-4023-aee7-2f9e5fc81a45	d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-04 02:30:00+05:30
da7216a2-72bf-4dbb-af1c-b912224f272f	d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-04 02:30:00+05:30
10503997-68e5-4190-aaa3-90eee78f59a2	d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-04 02:30:00+05:30
8570355e-e43a-44dc-a8f4-dd678c09c244	4bcb0d91-384a-46f5-b35c-e0bbfdfa40e5	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-01 20:30:00+05:30
0ec99eef-d6ce-4c59-80ff-56776b3e0080	bca9eabf-95ae-446e-b985-bc7bfbd79fdb	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-25 20:30:00+05:30
b4441b58-6a52-4bae-80fa-fa2ee9338d78	bca9eabf-95ae-446e-b985-bc7bfbd79fdb	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-25 20:30:00+05:30
4b6724f3-e87b-419d-9e48-000560dc7f7d	bca9eabf-95ae-446e-b985-bc7bfbd79fdb	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-06 01:00:00+05:30
a0d821f9-d698-43aa-8374-1c25c792bafd	bca9eabf-95ae-446e-b985-bc7bfbd79fdb	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-06 01:00:00+05:30
ea2920a7-635b-4915-a369-763bae9e9f7a	bca9eabf-95ae-446e-b985-bc7bfbd79fdb	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-06 01:00:00+05:30
661a3ed1-d9cb-4e40-b32b-df4f6db84383	bca9eabf-95ae-446e-b985-bc7bfbd79fdb	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-06 01:00:00+05:30
9adbefd7-114a-49da-a0a5-0ac4da1f62d1	05e4b481-4d7e-4ad8-9419-27ade94eca47	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-29 20:30:00+05:30
f75b2277-b658-4c83-9745-4feb339e9314	05e4b481-4d7e-4ad8-9419-27ade94eca47	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-29 20:30:00+05:30
7309d476-5494-40ee-b3cd-41c2c18312e2	05e4b481-4d7e-4ad8-9419-27ade94eca47	SCHEDULED	CANCELLED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-04 22:30:00+05:30
a44f6a49-ca3e-404f-933a-a64df5a49ea3	25ffa61a-60a5-476f-b74f-21f03d58d467	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-29 20:30:00+05:30
b612aabc-7d94-4bd9-a31d-f0f186af6c45	25ffa61a-60a5-476f-b74f-21f03d58d467	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-29 20:30:00+05:30
b4cb2ca5-0652-4552-9999-01121192c42a	25ffa61a-60a5-476f-b74f-21f03d58d467	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-07 01:30:00+05:30
cf831dfd-2d31-4c8d-a2df-575e7b45fc04	25ffa61a-60a5-476f-b74f-21f03d58d467	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-07 01:30:00+05:30
ff2d6e45-4a10-4822-80d2-bab3327ff363	25ffa61a-60a5-476f-b74f-21f03d58d467	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-07 01:30:00+05:30
2fbf04b5-decd-4ae9-89a3-bd1de914d327	25ffa61a-60a5-476f-b74f-21f03d58d467	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-07 01:30:00+05:30
d6ee9555-7cdc-4ea2-ba07-3f584e5e44ba	64183b13-5a34-4edb-9400-632f148e4e8b	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-28 20:30:00+05:30
dd753ff3-a6b1-4efb-a4db-15774c294f3f	64183b13-5a34-4edb-9400-632f148e4e8b	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-09-28 20:30:00+05:30
555aac9e-cbcf-40ad-80c3-23da156b2cf1	64183b13-5a34-4edb-9400-632f148e4e8b	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-07 21:00:00+05:30
2fd675e0-05b8-4d7f-8679-44b7742987ce	64183b13-5a34-4edb-9400-632f148e4e8b	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-07 21:00:00+05:30
b6716cae-0b3d-4d9b-8ba2-7e34014094d6	64183b13-5a34-4edb-9400-632f148e4e8b	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-07 21:00:00+05:30
01628026-d1fe-4cde-beed-453fe0b7bd25	64183b13-5a34-4edb-9400-632f148e4e8b	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-07 21:00:00+05:30
a3af6d52-1dc9-4924-8e1b-069a58ad0ed3	f87ecdf9-27d4-403a-b16d-7966dbc0eb52	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-05 20:30:00+05:30
9fd00235-e2d7-40b5-b82d-3cc08f6fb1ca	f87ecdf9-27d4-403a-b16d-7966dbc0eb52	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-05 20:30:00+05:30
fb1d8776-46d3-43eb-a6fe-b32a1a0077a3	f87ecdf9-27d4-403a-b16d-7966dbc0eb52	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-08 21:30:00+05:30
5c0c57e0-a857-420d-ab84-f29a71b53001	f87ecdf9-27d4-403a-b16d-7966dbc0eb52	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-08 21:30:00+05:30
0b6daaba-3ae0-4f2b-9911-efc5fe97bd99	f87ecdf9-27d4-403a-b16d-7966dbc0eb52	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-08 21:30:00+05:30
c500d855-48f2-46f5-b41b-ff506b865674	f87ecdf9-27d4-403a-b16d-7966dbc0eb52	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-08 21:30:00+05:30
993b7512-51c4-4e22-9a25-4d0aed595d2f	8bedc373-5d60-4bd9-abe1-4505c2d0c729	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-02 20:30:00+05:30
be975685-a6e1-41b5-bce0-6c296672c4a8	8bedc373-5d60-4bd9-abe1-4505c2d0c729	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-02 20:30:00+05:30
abba1311-00c7-40f0-a48e-695d8bd405fa	8bedc373-5d60-4bd9-abe1-4505c2d0c729	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-09 22:00:00+05:30
0daff3ce-acdd-48b7-8984-cc982edb049e	8bedc373-5d60-4bd9-abe1-4505c2d0c729	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-09 22:00:00+05:30
d2269d61-ea43-4f16-abbb-2adf0a0894b5	8bedc373-5d60-4bd9-abe1-4505c2d0c729	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-09 22:00:00+05:30
4f68bcdc-2aa4-4331-9ab3-a1c564338220	8bedc373-5d60-4bd9-abe1-4505c2d0c729	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-09 22:00:00+05:30
08ea9375-b833-40b8-a22a-f8f9861533d4	c0f629b8-8450-4a17-bf9f-4292a12033b3	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-04 20:30:00+05:30
790574df-ad64-4aeb-b27b-65f91e196623	5946509e-f88f-431b-9b40-0752cb627a5d	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-03 20:30:00+05:30
0eac8d49-1f52-4286-9a8d-30697df3e904	5946509e-f88f-431b-9b40-0752cb627a5d	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-03 20:30:00+05:30
221930a4-98d4-45e1-bd43-203dae2ea750	5946509e-f88f-431b-9b40-0752cb627a5d	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-10 19:30:00+05:30
7af90c82-7db4-4d83-bbe3-b59f0c4e0707	5946509e-f88f-431b-9b40-0752cb627a5d	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-10 19:30:00+05:30
b363430a-c2cb-4f73-b069-de7cc9458d93	5946509e-f88f-431b-9b40-0752cb627a5d	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-10 19:30:00+05:30
f46d7b3e-92cf-4933-a00c-64f7be1162a5	5946509e-f88f-431b-9b40-0752cb627a5d	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-10 19:30:00+05:30
e40c88ba-e9f6-4b81-9d08-b53213bfa1f2	14b650a8-7a35-4a23-8255-9c4e21abf8ac	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-11 20:30:00+05:30
e29df07b-b628-423b-a22e-7d8ccc0ccec5	14b650a8-7a35-4a23-8255-9c4e21abf8ac	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-11 20:30:00+05:30
db8db9ca-7927-4ed0-aec5-c17e76a90146	14b650a8-7a35-4a23-8255-9c4e21abf8ac	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-13 02:30:00+05:30
d91f6596-dd59-498d-b648-e86b24901fde	14b650a8-7a35-4a23-8255-9c4e21abf8ac	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-13 02:30:00+05:30
5f2ca89a-7a98-4688-8c2b-d80676c7653d	14b650a8-7a35-4a23-8255-9c4e21abf8ac	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-13 02:30:00+05:30
31a06285-62af-4ceb-89da-621f250d4fba	14b650a8-7a35-4a23-8255-9c4e21abf8ac	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-13 02:30:00+05:30
6304d746-894a-46a2-a685-c7c1cb5effef	864b53a9-ef6a-4b31-be7b-b48a719e5663	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-12 20:30:00+05:30
0c4769a6-aa42-403a-9a15-367d41955c4c	864b53a9-ef6a-4b31-be7b-b48a719e5663	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-12 20:30:00+05:30
29f59622-b922-41a0-b4a6-5ef55654a246	864b53a9-ef6a-4b31-be7b-b48a719e5663	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-15 02:30:00+05:30
d480ccf2-7168-4d67-bfa7-efefe763f64d	864b53a9-ef6a-4b31-be7b-b48a719e5663	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-15 02:30:00+05:30
6be98abd-214b-4e80-bcf6-387bac8eecb2	864b53a9-ef6a-4b31-be7b-b48a719e5663	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-15 02:30:00+05:30
c3b84209-daac-47cc-8240-e8800e36e7ed	864b53a9-ef6a-4b31-be7b-b48a719e5663	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-15 02:30:00+05:30
54f27f82-8f50-455d-a01a-09ebcdf32d54	27dcab39-0a18-4306-af8a-ba9c367ecfe3	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-06 20:30:00+05:30
f68bd374-6405-46ae-8689-9bc2f30a3362	27dcab39-0a18-4306-af8a-ba9c367ecfe3	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-06 20:30:00+05:30
65d01cfe-89d6-48f5-ab38-6dc08085e23b	27dcab39-0a18-4306-af8a-ba9c367ecfe3	SCHEDULED	CANCELLED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-13 22:30:00+05:30
af00ea7e-00f0-46ed-b1b3-b05572e4e805	c05ee3a4-c436-4e3d-9af9-004754f50c6f	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-13 20:30:00+05:30
79e71b46-b823-4f43-b6a6-06967e87685f	c05ee3a4-c436-4e3d-9af9-004754f50c6f	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-13 20:30:00+05:30
c78b9110-2752-4515-8a26-747274c1dd0b	c05ee3a4-c436-4e3d-9af9-004754f50c6f	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-15 21:30:00+05:30
095aefb2-8495-4874-83ba-742a6ac09ecb	c05ee3a4-c436-4e3d-9af9-004754f50c6f	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-15 21:30:00+05:30
af493ba3-41e4-434e-a5b2-5fcbb295c9ba	c05ee3a4-c436-4e3d-9af9-004754f50c6f	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-15 21:30:00+05:30
dc0a257d-80a8-4c04-9fc3-aefe4b2bc77a	c05ee3a4-c436-4e3d-9af9-004754f50c6f	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-15 21:30:00+05:30
e8cfdd33-1b72-45f5-bf50-755187e1e921	7d98a213-e69b-4aaf-beea-ed5a4d003274	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-15 20:30:00+05:30
ff6f5a81-8d87-470a-82cb-d1344d5e438b	7d98a213-e69b-4aaf-beea-ed5a4d003274	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-15 20:30:00+05:30
54c5376f-2f20-4984-8f42-2fa7db9cd315	7d98a213-e69b-4aaf-beea-ed5a4d003274	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-17 03:00:00+05:30
f565b475-3017-45b5-ac09-c1d5e2e255a3	7d98a213-e69b-4aaf-beea-ed5a4d003274	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-17 03:00:00+05:30
d824e5f5-7294-4801-89e7-274bff339f35	7d98a213-e69b-4aaf-beea-ed5a4d003274	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-17 03:00:00+05:30
650c26fe-6a4f-49b8-913a-a165a552a80c	7d98a213-e69b-4aaf-beea-ed5a4d003274	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-17 03:00:00+05:30
3ecf617d-27db-40ab-9780-5a2e0c0e4059	94fe133f-d266-4cf2-98cc-264641ca1f36	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-17 20:30:00+05:30
27a185a6-4020-4773-b0eb-090e4fedccd4	94fe133f-d266-4cf2-98cc-264641ca1f36	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-17 20:30:00+05:30
5a026a34-a4f6-4864-b11f-4a335c9f7191	94fe133f-d266-4cf2-98cc-264641ca1f36	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-19 20:30:00+05:30
45a4cc0d-0f08-4248-917d-8165c5fd87da	94fe133f-d266-4cf2-98cc-264641ca1f36	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-19 20:30:00+05:30
aeeb2900-caa7-4b1b-b6b4-c4c6580fb98c	94fe133f-d266-4cf2-98cc-264641ca1f36	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-19 20:30:00+05:30
1ad7ea32-f583-433a-aaec-b7cb58d6e1dc	94fe133f-d266-4cf2-98cc-264641ca1f36	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-19 20:30:00+05:30
c4496a77-5438-4ce8-b188-b7f2b8cfade3	16075c7d-2f00-42ec-97f1-c46c4d57671d	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-10 20:30:00+05:30
c0456045-1ff6-43e2-b11b-ec4be852c917	16075c7d-2f00-42ec-97f1-c46c4d57671d	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-10 20:30:00+05:30
abc0eaed-217c-409c-a21f-70b093aef95c	16075c7d-2f00-42ec-97f1-c46c4d57671d	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-20 01:30:00+05:30
316bbbac-67f7-495c-88e3-150f337e76c9	16075c7d-2f00-42ec-97f1-c46c4d57671d	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-20 01:30:00+05:30
7a5885e2-83cf-4849-99a2-97436d45f608	16075c7d-2f00-42ec-97f1-c46c4d57671d	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-20 01:30:00+05:30
7c191032-fb28-48c2-b319-b71738a5808d	16075c7d-2f00-42ec-97f1-c46c4d57671d	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-20 01:30:00+05:30
a820cb1f-38c4-4cfa-ab1b-52b3f82c4c2a	ec340473-8c04-4d15-a597-d4548bfb0052	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-10 20:30:00+05:30
602ffa0d-bd06-4381-9af8-7b40710b3f4a	ec340473-8c04-4d15-a597-d4548bfb0052	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-10 20:30:00+05:30
80c34a46-e5ee-4236-93a6-2e10aafd68d0	ec340473-8c04-4d15-a597-d4548bfb0052	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-19 22:00:00+05:30
415e8485-5518-4e58-b00b-146206610db2	ec340473-8c04-4d15-a597-d4548bfb0052	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-19 22:00:00+05:30
29bd0758-62b5-4b9f-996f-ace97485d958	ec340473-8c04-4d15-a597-d4548bfb0052	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-19 22:00:00+05:30
2fa70f45-115b-498d-bdda-550261910cd4	ec340473-8c04-4d15-a597-d4548bfb0052	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-19 22:00:00+05:30
446f5a2b-813a-4c2d-9868-9a625d150310	9ae55224-39e0-42cf-b67d-f69643bf565a	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-13 20:30:00+05:30
47671ecf-b43a-4b9c-be91-7b5aec97d9e9	9ae55224-39e0-42cf-b67d-f69643bf565a	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-13 20:30:00+05:30
aa9c7174-463d-48ed-8ceb-6336c2490a51	9ae55224-39e0-42cf-b67d-f69643bf565a	SCHEDULED	CANCELLED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-19 22:30:00+05:30
8fc57452-f19b-4986-86f2-fc0515d02b23	a2e67927-2e37-4e68-8db9-cbe356df9f49	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-12 20:30:00+05:30
354d2093-6826-4570-b453-32fb1d6739e4	a2e67927-2e37-4e68-8db9-cbe356df9f49	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-12 20:30:00+05:30
a85fe3fc-e092-4f17-aec1-a287ba7e7d45	a2e67927-2e37-4e68-8db9-cbe356df9f49	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-22 20:00:00+05:30
5656821f-7d32-40f2-a45a-46e268fdd325	a2e67927-2e37-4e68-8db9-cbe356df9f49	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-22 20:00:00+05:30
7700e50d-d57a-43db-82ae-be941304b4e2	a2e67927-2e37-4e68-8db9-cbe356df9f49	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-22 20:00:00+05:30
6503923c-4ed8-4621-8fdd-be7a8ebeb708	a2e67927-2e37-4e68-8db9-cbe356df9f49	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-22 20:00:00+05:30
1401addf-9b39-48e6-9d98-ccc6c36d654b	94f5ae2e-7638-4ecb-8e61-7c114b022526	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-21 20:30:00+05:30
7b1381b9-6766-444a-9780-7c3eb649d391	94f5ae2e-7638-4ecb-8e61-7c114b022526	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-21 20:30:00+05:30
0468b1b0-4934-43dd-b619-95ac20ad87d8	94f5ae2e-7638-4ecb-8e61-7c114b022526	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-24 22:00:00+05:30
ef275e35-aceb-4ce5-be79-26befb7f8c96	94f5ae2e-7638-4ecb-8e61-7c114b022526	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-24 22:00:00+05:30
13c98c65-ff87-4bfd-afe2-91c3b7d02c8e	94f5ae2e-7638-4ecb-8e61-7c114b022526	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-24 22:00:00+05:30
80b1cac0-a79b-489e-b807-9b5f3a0112b4	94f5ae2e-7638-4ecb-8e61-7c114b022526	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-24 22:00:00+05:30
b7a4ea1b-9af8-4a69-a5de-ddac526c0868	0e07495c-95c7-4177-a25c-ca0a94448d93	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-23 20:30:00+05:30
e52373c7-d884-4b6c-a760-9f2fa3b76cf2	0e07495c-95c7-4177-a25c-ca0a94448d93	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-23 20:30:00+05:30
3ac49925-05da-4bb7-8729-05890d4bebfa	0e07495c-95c7-4177-a25c-ca0a94448d93	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-26 21:30:00+05:30
8f91d88a-94ae-417a-9046-612507f45364	0e07495c-95c7-4177-a25c-ca0a94448d93	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-26 21:30:00+05:30
a84dce81-69a9-46e8-8f77-69e715809fcd	0e07495c-95c7-4177-a25c-ca0a94448d93	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-26 21:30:00+05:30
a91a0dba-5ad4-484f-9dc1-3c48ce8f2431	0e07495c-95c7-4177-a25c-ca0a94448d93	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-26 21:30:00+05:30
e9fb4a9b-35da-4651-badd-91992ac44ba9	b97ebd32-b50c-4fc8-803d-e777da3ef176	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-23 20:30:00+05:30
af8238be-f29b-4eb0-a55c-f7ce13a32976	b97ebd32-b50c-4fc8-803d-e777da3ef176	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-23 20:30:00+05:30
3780f2c0-8ab5-41b8-ad2a-f57b1a0c955b	b97ebd32-b50c-4fc8-803d-e777da3ef176	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-28 01:00:00+05:30
5ae515e2-0630-435e-88c8-d06d008e190e	b97ebd32-b50c-4fc8-803d-e777da3ef176	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-28 01:00:00+05:30
6c9b19b5-c546-4f03-bce3-4347b57e531b	b97ebd32-b50c-4fc8-803d-e777da3ef176	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-28 01:00:00+05:30
ebf2f421-d202-45f7-8385-b506da1b39fa	b97ebd32-b50c-4fc8-803d-e777da3ef176	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-28 01:00:00+05:30
1f215598-49be-4eb4-b03b-32a5929fcf5b	7cf68160-111f-47ab-a298-4f9b635b9704	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-27 20:30:00+05:30
c4122b10-6787-401e-9a24-aa0744c0742b	7cf68160-111f-47ab-a298-4f9b635b9704	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-27 20:30:00+05:30
4758e666-5035-4727-af02-5e67c82a7107	7cf68160-111f-47ab-a298-4f9b635b9704	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-28 22:30:00+05:30
d83b51c0-e28c-4668-80b4-6526e740c94c	7cf68160-111f-47ab-a298-4f9b635b9704	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-28 22:30:00+05:30
4d37454f-04ab-46da-a418-1b57554003dc	7cf68160-111f-47ab-a298-4f9b635b9704	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-28 22:30:00+05:30
a69c95f4-7a63-4284-b100-639e8a4b3288	7cf68160-111f-47ab-a298-4f9b635b9704	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-28 22:30:00+05:30
10d44b2d-8ee6-431c-9a3f-b9cf8d9a5a8d	66408651-cf27-4912-8425-f8f79b94678f	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-22 20:30:00+05:30
b9f30de8-4d95-48bc-8450-2bbed3ab5723	66408651-cf27-4912-8425-f8f79b94678f	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-22 20:30:00+05:30
606abbed-f76f-48e7-9fc2-c9a6cc694e83	66408651-cf27-4912-8425-f8f79b94678f	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-01 00:30:00+05:30
d85db581-f717-4138-9e2f-dfa800174811	66408651-cf27-4912-8425-f8f79b94678f	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-01 00:30:00+05:30
64e889c1-5d4a-4ea4-bd41-7d23b75d126a	66408651-cf27-4912-8425-f8f79b94678f	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-01 00:30:00+05:30
38f317bc-6b22-457f-8822-93e9b36e59bf	66408651-cf27-4912-8425-f8f79b94678f	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-01 00:30:00+05:30
20b8f572-a1af-40bb-8c0c-b2f1ae644a64	45c20def-fa1c-40e2-8e3e-664617fe81ef	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-24 20:30:00+05:30
a38c6776-dd2e-4079-b6fa-bc44199bcc9d	45c20def-fa1c-40e2-8e3e-664617fe81ef	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-10-24 20:30:00+05:30
483987e9-8f3f-489c-920e-d9f74e3bd14c	45c20def-fa1c-40e2-8e3e-664617fe81ef	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-03 02:30:00+05:30
2b5a5724-080f-4be7-834f-dc71893cf8c6	45c20def-fa1c-40e2-8e3e-664617fe81ef	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-03 02:30:00+05:30
7e206953-16e4-4e9b-8992-015b1ff5f61b	45c20def-fa1c-40e2-8e3e-664617fe81ef	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-03 02:30:00+05:30
74ed4004-4d9d-414f-bc44-75317cc149aa	45c20def-fa1c-40e2-8e3e-664617fe81ef	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-03 02:30:00+05:30
a902753a-5693-4fed-9f17-7586df06b2b0	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-03 21:30:00+05:30
baaf6adf-0205-48e4-be1c-47e8cc7726b0	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-03 21:30:00+05:30
44d4ab34-f29d-461d-a532-de2c4bad5f4d	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-06 20:30:00+05:30
2007daa1-9a94-411d-9509-1db8398fc240	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-06 20:30:00+05:30
59d9f325-e171-4214-8c1f-646a471609c2	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-06 20:30:00+05:30
55a2e323-25bc-4c09-9106-f54436faed60	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-06 20:30:00+05:30
495dc37f-4bea-41e5-9c4e-03bd7098a42d	f2553322-10c2-4cff-8a37-7211aa0704d8	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-30 20:30:00+05:30
a4e87e8c-546d-442e-94c2-4a2776cc0a37	f2553322-10c2-4cff-8a37-7211aa0704d8	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-30 20:30:00+05:30
e6cbceaa-629f-491a-8a41-f7b6381c9bca	f2553322-10c2-4cff-8a37-7211aa0704d8	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-10 03:30:00+05:30
ad0de28e-d3a2-4fd5-9259-e926d6093daa	f2553322-10c2-4cff-8a37-7211aa0704d8	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-10 03:30:00+05:30
81c8fbb5-614a-4d9f-801d-f6b6942fe694	f2553322-10c2-4cff-8a37-7211aa0704d8	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-10 03:30:00+05:30
068cf3da-c039-4e82-96db-305aeecdbb86	f2553322-10c2-4cff-8a37-7211aa0704d8	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-10 03:30:00+05:30
249fb50c-eed7-4075-8316-52d802ac6d5a	b4c92e22-8a08-4a4c-af69-1556bae5a15e	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-31 20:30:00+05:30
7ec33690-7239-4a23-99cd-b563079b0261	b4c92e22-8a08-4a4c-af69-1556bae5a15e	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-31 20:30:00+05:30
60e1c46c-6fb1-493b-b766-ba60b898d028	b4c92e22-8a08-4a4c-af69-1556bae5a15e	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-09 22:30:00+05:30
f098df97-ece7-441f-844c-be8f5015aee0	b4c92e22-8a08-4a4c-af69-1556bae5a15e	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-09 22:30:00+05:30
b586db2e-124e-44f1-85be-82a5d50d2db6	b4c92e22-8a08-4a4c-af69-1556bae5a15e	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-09 22:30:00+05:30
39561a39-6506-4941-a991-394f3c7e425c	b4c92e22-8a08-4a4c-af69-1556bae5a15e	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-09 22:30:00+05:30
e216d83e-c8d5-4d8b-b7db-3396c32ef346	4fe26398-82bc-4255-bfd9-ae499a32c1a5	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-03 21:30:00+05:30
3d705205-53b2-4903-9cfb-adeb768bdf12	4fe26398-82bc-4255-bfd9-ae499a32c1a5	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-03 21:30:00+05:30
840e45b9-4ae0-467a-b751-9c23fcb7c97e	4fe26398-82bc-4255-bfd9-ae499a32c1a5	SCHEDULED	CANCELLED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-08 23:30:00+05:30
2ac03a95-37c8-4b49-baf5-83b50144af29	8ad70402-b028-4137-b69c-cd44b453af18	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-08 21:30:00+05:30
58002022-ccfc-42c7-b7cd-adde2fda3316	8ad70402-b028-4137-b69c-cd44b453af18	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-08 21:30:00+05:30
30e1f6c5-dfad-4218-99d1-dd75f64f0103	8ad70402-b028-4137-b69c-cd44b453af18	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-13 01:00:00+05:30
1862cdc6-af3b-49ae-9f75-f1decd080ad5	8ad70402-b028-4137-b69c-cd44b453af18	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-13 01:00:00+05:30
322055f0-c031-4138-afcf-8378b9076291	8ad70402-b028-4137-b69c-cd44b453af18	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-13 01:00:00+05:30
4c0c5f77-887a-46aa-bb53-0002d57dca07	8ad70402-b028-4137-b69c-cd44b453af18	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-13 01:00:00+05:30
af54682a-ee38-4a35-a881-41074d569735	92ccf081-4696-42da-87c2-11285f19ba8a	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-08 21:30:00+05:30
2ed111fc-2632-42f4-931e-8fa5c26fcb77	92ccf081-4696-42da-87c2-11285f19ba8a	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-08 21:30:00+05:30
290d28d4-1ba0-4583-ba86-c39fcb63e7aa	92ccf081-4696-42da-87c2-11285f19ba8a	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-14 03:30:00+05:30
86cb5026-007e-4636-b3fd-98fdb328831b	92ccf081-4696-42da-87c2-11285f19ba8a	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-14 03:30:00+05:30
af6199b1-d462-44a5-ac6a-430e1efb1327	92ccf081-4696-42da-87c2-11285f19ba8a	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-14 03:30:00+05:30
5d52c4b7-4fa3-46d1-89bc-acfdf4c7a748	92ccf081-4696-42da-87c2-11285f19ba8a	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-14 03:30:00+05:30
3d9a4ec4-66a6-4f13-8ff3-d6b414ea94bc	12b6adaa-7397-41e0-b49c-225a6410b8fb	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-09 21:30:00+05:30
fe32e5e5-7b88-437f-a493-734601eb3417	12b6adaa-7397-41e0-b49c-225a6410b8fb	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-09 21:30:00+05:30
fefd6f5f-b675-4856-b9d3-c726c5d8aae9	12b6adaa-7397-41e0-b49c-225a6410b8fb	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-14 22:00:00+05:30
1e0f5270-8275-423d-8ae0-6f773ebd4358	12b6adaa-7397-41e0-b49c-225a6410b8fb	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-14 22:00:00+05:30
22e6a0eb-d8bd-48db-8abb-e4b821cd47f8	12b6adaa-7397-41e0-b49c-225a6410b8fb	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-14 22:00:00+05:30
2ca7abc5-5909-4baf-ad37-d3e4873c99ae	12b6adaa-7397-41e0-b49c-225a6410b8fb	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-14 22:00:00+05:30
0a136cc2-8899-4967-bc95-29788d99b993	baad50a4-2489-44bd-95ff-c14fbe57324c	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-08 21:30:00+05:30
61ea80cb-5bce-403b-9a51-50e3c99c07d5	baad50a4-2489-44bd-95ff-c14fbe57324c	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-08 21:30:00+05:30
93623b50-2365-42f3-a014-72c7c24fc8e1	baad50a4-2489-44bd-95ff-c14fbe57324c	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-15 02:30:00+05:30
2dd18560-1f4c-46dc-94fa-3950a0f4765d	baad50a4-2489-44bd-95ff-c14fbe57324c	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-15 02:30:00+05:30
33c926dd-6778-4cf3-892e-2a4cbb6500dd	baad50a4-2489-44bd-95ff-c14fbe57324c	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-15 02:30:00+05:30
6b6e78fd-9fc2-4b7c-97fa-b0e19bfdf879	baad50a4-2489-44bd-95ff-c14fbe57324c	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-15 02:30:00+05:30
777c7b4c-d083-47d2-893e-7e23077cc70b	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-12 21:30:00+05:30
7ae3c452-1f9d-4ec4-a050-df4a060d347e	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-12 21:30:00+05:30
38707235-1861-413c-a9bd-45fce6faa595	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-16 23:00:00+05:30
351acdd0-04a5-4f9a-a035-eeeac3b4cfd3	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-16 23:00:00+05:30
54efbbbb-c5fa-4f4e-8b80-42e76a8513a3	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-16 23:00:00+05:30
b9ba0d38-6ea0-444a-9e65-8ce3b264e413	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-16 23:00:00+05:30
8cc75311-0c38-4950-8196-721546ebff81	ccdf1fb2-d785-4dbf-bd95-ae255f19f38d	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-09 21:30:00+05:30
cfdbeea7-512f-4ba1-93e4-b62238a89101	ccdf1fb2-d785-4dbf-bd95-ae255f19f38d	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-09 21:30:00+05:30
45524886-3c21-435f-b653-39500e1befeb	ccdf1fb2-d785-4dbf-bd95-ae255f19f38d	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-17 21:00:00+05:30
66cadd9c-1c43-416d-8898-1b71a345cd37	ccdf1fb2-d785-4dbf-bd95-ae255f19f38d	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-17 21:00:00+05:30
2bb65dc3-7876-44e8-a061-a2506657972f	ccdf1fb2-d785-4dbf-bd95-ae255f19f38d	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-17 21:00:00+05:30
48e9547e-d2ab-481d-a952-3ca211289548	ccdf1fb2-d785-4dbf-bd95-ae255f19f38d	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-17 21:00:00+05:30
90d1703e-38ec-4dc2-b09f-691a650bd061	91de8e99-37f1-4dad-9c80-689e10bc0eae	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-10 21:30:00+05:30
35de3e74-75c4-45f2-9ff2-0b813d7f4dc5	91de8e99-37f1-4dad-9c80-689e10bc0eae	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-10 21:30:00+05:30
e45cf1c9-056f-4504-9cd2-aa78d1d92fcb	91de8e99-37f1-4dad-9c80-689e10bc0eae	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-20 03:00:00+05:30
a08f49b2-8204-41e1-94d9-1899ee7ba9b0	91de8e99-37f1-4dad-9c80-689e10bc0eae	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-20 03:00:00+05:30
e1c21add-b9f7-4d43-834e-415bebd591c9	91de8e99-37f1-4dad-9c80-689e10bc0eae	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-20 03:00:00+05:30
e0d0b9f2-cf1a-4a9a-8959-3c3817459463	91de8e99-37f1-4dad-9c80-689e10bc0eae	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-20 03:00:00+05:30
a7edb7e7-e675-4c6a-932e-cdf48c503061	e4eccd0b-ae9f-4bea-819a-6a6829c60d91	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-17 21:30:00+05:30
9e9d6bc5-cc3a-4e14-8173-f2e835f5ecb7	e4eccd0b-ae9f-4bea-819a-6a6829c60d91	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-17 21:30:00+05:30
53d79d8b-6eee-4b89-ac6c-7f5b034d15a3	e4eccd0b-ae9f-4bea-819a-6a6829c60d91	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-23 23:00:00+05:30
75909318-2912-4a43-b890-1c4f34b9733f	e4eccd0b-ae9f-4bea-819a-6a6829c60d91	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-23 23:00:00+05:30
99081ec2-95f1-4985-a48b-edd71f99f882	e4eccd0b-ae9f-4bea-819a-6a6829c60d91	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-23 23:00:00+05:30
2c2f454b-9e17-4298-8b2d-9ed60094439b	e4eccd0b-ae9f-4bea-819a-6a6829c60d91	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-23 23:00:00+05:30
57796d85-3a7d-4863-8496-cf1d61f86729	ceb54f52-9d74-4b56-86df-f271be171456	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-13 21:30:00+05:30
0c1fd782-f9a9-48d2-b8b4-099a117dfcdb	ceb54f52-9d74-4b56-86df-f271be171456	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-13 21:30:00+05:30
99894553-3283-42ac-9fcc-ae7c6f09af1b	ceb54f52-9d74-4b56-86df-f271be171456	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-24 00:00:00+05:30
8da1ffc1-dfeb-4c46-bc4a-9e7397f3c183	ceb54f52-9d74-4b56-86df-f271be171456	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-24 00:00:00+05:30
6bce4c91-f99a-4b6b-a908-85933f82733a	ceb54f52-9d74-4b56-86df-f271be171456	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-24 00:00:00+05:30
f5f020a7-7dc2-4a76-92cd-7014a82be260	ceb54f52-9d74-4b56-86df-f271be171456	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-24 00:00:00+05:30
72667682-13c1-4cc4-9507-3c8e4779a5e1	e2edae23-6168-486d-b86f-8e4cdaa02d9d	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-20 21:30:00+05:30
54aee993-af75-4293-a02f-1bb6b2d0ee93	e2edae23-6168-486d-b86f-8e4cdaa02d9d	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-20 21:30:00+05:30
cb07ce61-797c-4fdd-8088-877ac6d3aefd	e2edae23-6168-486d-b86f-8e4cdaa02d9d	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-25 01:00:00+05:30
0e689fb6-6a46-4756-a3ac-ae8d500c4b62	e2edae23-6168-486d-b86f-8e4cdaa02d9d	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-25 01:00:00+05:30
bee8f20f-143f-4576-bf34-09d420c57c11	e2edae23-6168-486d-b86f-8e4cdaa02d9d	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-25 01:00:00+05:30
2dab39c1-6ab9-4103-9fe8-17cd34885449	e2edae23-6168-486d-b86f-8e4cdaa02d9d	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-25 01:00:00+05:30
ac415873-1003-495c-9eff-eb5a8f11b023	ad823400-61d1-4929-ba47-12d4df5ce747	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-20 21:30:00+05:30
413670b1-2392-4a02-85a8-a37f43898b6a	ad823400-61d1-4929-ba47-12d4df5ce747	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-20 21:30:00+05:30
c690da4f-061d-4f97-ae15-f0655e66aa82	ad823400-61d1-4929-ba47-12d4df5ce747	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-26 04:00:00+05:30
f0862bc5-03b9-45bd-9374-3a72336fac00	ad823400-61d1-4929-ba47-12d4df5ce747	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-26 04:00:00+05:30
9b87a955-5122-424b-82d2-9aa37f20c840	ad823400-61d1-4929-ba47-12d4df5ce747	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-26 04:00:00+05:30
8d65de12-2cf9-46e8-ba37-bb336e568322	25446034-bdf6-4173-83e5-98e451b64a7f	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-24 21:30:00+05:30
d1615710-1c05-40c6-a755-b6bf05995b46	25446034-bdf6-4173-83e5-98e451b64a7f	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-24 21:30:00+05:30
6ddca29c-3ddc-4650-a4d4-5bf7f0da3a94	25446034-bdf6-4173-83e5-98e451b64a7f	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-26 01:00:00+05:30
d48da2f6-3d49-497c-bb72-a932f86b6e5b	25446034-bdf6-4173-83e5-98e451b64a7f	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-26 01:00:00+05:30
58cfa953-649c-42b1-8cd1-4b2d10c459e3	25446034-bdf6-4173-83e5-98e451b64a7f	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-26 01:00:00+05:30
38325542-b7ed-4608-aeab-ca358c35a9ac	25446034-bdf6-4173-83e5-98e451b64a7f	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-26 01:00:00+05:30
4eb09125-a317-444e-8f57-c12c4d1a9a04	ef8a7e30-d091-4085-ac60-61272eb1d44e	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-21 21:30:00+05:30
82fe2472-aec3-4af4-a29a-3a5b282161bc	ef8a7e30-d091-4085-ac60-61272eb1d44e	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-21 21:30:00+05:30
9d314511-d08d-4fdf-8238-a30eabc63dbc	ef8a7e30-d091-4085-ac60-61272eb1d44e	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-26 02:00:00+05:30
f2b45fd0-21d7-450e-9719-7ead9c5dea10	ef8a7e30-d091-4085-ac60-61272eb1d44e	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-26 02:00:00+05:30
0f1b78aa-d3ee-4ac2-8a15-b56f86f7e549	ef8a7e30-d091-4085-ac60-61272eb1d44e	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-26 02:00:00+05:30
5b7fafe4-d338-4104-9127-9469b13d7e6b	ef8a7e30-d091-4085-ac60-61272eb1d44e	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-26 02:00:00+05:30
e04157d6-a0e1-4095-b254-c4e462e006b9	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-18 21:30:00+05:30
cabaccc0-4575-4a79-b8ea-b70e67f46068	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-18 21:30:00+05:30
6dd66444-c44c-4642-9eb5-4b3acb60fdb8	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-27 04:00:00+05:30
91fb1fc7-9aea-4aca-93d9-538bfce744a4	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-27 04:00:00+05:30
1b97d69e-ffd0-4d5b-b54b-b1fcecb285cf	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-27 04:00:00+05:30
16aee4b7-c2fd-4ecf-905d-8253677e6218	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-27 04:00:00+05:30
7028985c-0274-4a2c-a99f-893b1c449cce	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-20 21:30:00+05:30
1162c9a1-985a-4c14-a70d-e3b3cd42d022	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-20 21:30:00+05:30
12dceade-8e2a-46fd-a823-218158cad9ef	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-27 02:30:00+05:30
f52980a5-1278-4b8a-8046-4cfea253f726	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-27 02:30:00+05:30
7f5ab070-b88f-497d-b81c-3a491496f8b9	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-27 02:30:00+05:30
5d796774-775b-461b-8286-a21fd437f31d	1794279f-2dba-4027-84ed-3e753a936d0e	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-23 21:30:00+05:30
d3100cea-2a05-4694-abc1-96755885e501	1794279f-2dba-4027-84ed-3e753a936d0e	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-23 21:30:00+05:30
3f56158e-6c7d-488c-be40-2eda3f5bf658	1794279f-2dba-4027-84ed-3e753a936d0e	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-28 03:30:00+05:30
04ef354e-57af-4652-abd4-08291ba58748	1794279f-2dba-4027-84ed-3e753a936d0e	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-28 03:30:00+05:30
1192f290-ec80-4f08-a6f2-9bd65f28edf6	4dba7a4c-21b7-45df-8156-f466c0f9db2f	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-23 21:30:00+05:30
1b642661-91f6-40b4-911b-2fc0184a2c4d	69eacfb1-0ef1-4e24-8eed-645cdcc0696f	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-18 21:30:00+05:30
33806db7-7142-4411-958b-855bfc702b00	69eacfb1-0ef1-4e24-8eed-645cdcc0696f	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-18 21:30:00+05:30
93dce015-5eb9-4249-80ea-08ec957fae37	69eacfb1-0ef1-4e24-8eed-645cdcc0696f	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-28 23:00:00+05:30
9ae2c9fe-833c-44ce-9ced-c34915effa27	69eacfb1-0ef1-4e24-8eed-645cdcc0696f	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-28 23:00:00+05:30
c66ee0b1-de5b-43c0-8d2b-4ced8063beb4	69eacfb1-0ef1-4e24-8eed-645cdcc0696f	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-28 23:00:00+05:30
18d5145e-05af-47e7-94fe-8f033922a786	69eacfb1-0ef1-4e24-8eed-645cdcc0696f	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-28 23:00:00+05:30
b2dfb949-5278-4ea7-99bd-a29d2b5e51d7	58662fdc-372a-4e68-bed6-45596eae630a	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-21 21:30:00+05:30
03923050-9f2a-43c5-bb38-6f9b35ecae13	58662fdc-372a-4e68-bed6-45596eae630a	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-21 21:30:00+05:30
fc86a00f-7eee-4db4-8451-52c92da31a3b	58662fdc-372a-4e68-bed6-45596eae630a	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-28 21:30:00+05:30
8b1d00ab-889d-4d2c-b9ac-be0d315839ea	58662fdc-372a-4e68-bed6-45596eae630a	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-28 21:30:00+05:30
14f21d99-a5c7-4f20-91a7-2ceec328338f	58662fdc-372a-4e68-bed6-45596eae630a	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-28 21:30:00+05:30
4335b276-8ce9-417d-a9b3-ca01a991e519	e62845a0-5327-4aa8-b1cb-91aa65a11dd8	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-26 21:30:00+05:30
b34054c1-abee-4f03-97c2-22b698899990	e62845a0-5327-4aa8-b1cb-91aa65a11dd8	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-26 21:30:00+05:30
e99d8457-1185-40d4-9ef3-4d1c9761db30	e62845a0-5327-4aa8-b1cb-91aa65a11dd8	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 00:00:00+05:30
f03e330e-8ca0-43da-8a12-55cdfcff597f	e62845a0-5327-4aa8-b1cb-91aa65a11dd8	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 00:00:00+05:30
4c23ac91-b7b4-4dae-8d78-e1dec5168eac	a847dec3-7e0c-49de-80c3-453e1429c004	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-20 21:30:00+05:30
3e888282-3cc6-473c-9075-fc8200bd4a1b	a847dec3-7e0c-49de-80c3-453e1429c004	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-20 21:30:00+05:30
9b76ab84-ea82-4265-88a3-11ca26b953cb	a847dec3-7e0c-49de-80c3-453e1429c004	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 20:30:00+05:30
b4adf77b-a4e6-42c5-bc81-3d9f6112a51d	a847dec3-7e0c-49de-80c3-453e1429c004	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 20:30:00+05:30
957aff1d-21fc-454d-ba07-9a3fa9adfcb9	a847dec3-7e0c-49de-80c3-453e1429c004	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 20:30:00+05:30
bb3e88e5-d9c9-40af-8faa-365414f1388e	a847dec3-7e0c-49de-80c3-453e1429c004	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 20:30:00+05:30
360fa59d-160f-4a76-bae5-397542bc8ff6	54b95399-d201-466c-aae3-2f2584a99f5d	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-21 21:30:00+05:30
f1735b61-4dfd-4242-abb0-d3b49b4cb475	54b95399-d201-466c-aae3-2f2584a99f5d	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-21 21:30:00+05:30
f68af688-13fb-4b90-9976-b5ccb8efeb04	54b95399-d201-466c-aae3-2f2584a99f5d	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-30 21:00:00+05:30
0116a237-456e-4c40-9d5a-3f91ef5697c0	54b95399-d201-466c-aae3-2f2584a99f5d	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-30 21:00:00+05:30
0d39dd47-abc9-4be0-8280-bf9cb3100a25	54b95399-d201-466c-aae3-2f2584a99f5d	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-30 21:00:00+05:30
a0bb7129-8ffb-494f-bfa7-2a6ad2b684cf	54b95399-d201-466c-aae3-2f2584a99f5d	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-30 21:00:00+05:30
0714ae96-e6a2-4680-a65a-d24c429f94df	fd1b7b8d-a483-4886-b59c-65352d75779d	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-29 21:30:00+05:30
15fb0ff0-f598-4464-bba9-3e7dd03bfd5d	fd1b7b8d-a483-4886-b59c-65352d75779d	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-29 21:30:00+05:30
b4ce480b-454b-4165-a0b8-f0f8b650f4f8	fd1b7b8d-a483-4886-b59c-65352d75779d	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 20:30:00+05:30
93306e79-c4bd-46dd-b8ba-3eae977f977a	fd1b7b8d-a483-4886-b59c-65352d75779d	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 20:30:00+05:30
6cba2e46-c9ed-45ce-b802-d116205e884b	fd1b7b8d-a483-4886-b59c-65352d75779d	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 20:30:00+05:30
7614ed40-d05a-4491-b3ad-b8b637279382	42dce331-6e1a-4e03-89f4-244016474732	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-24 21:30:00+05:30
250e9408-fcf8-4758-b2fd-af2818272819	42dce331-6e1a-4e03-89f4-244016474732	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-24 21:30:00+05:30
ef805bf3-6b28-475b-8b61-496f773e6465	42dce331-6e1a-4e03-89f4-244016474732	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-01 03:00:00+05:30
77536736-9707-4c07-b966-b78e3c46ff73	42dce331-6e1a-4e03-89f4-244016474732	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-01 03:00:00+05:30
fec074eb-69b0-4606-9504-55cccab2293d	42dce331-6e1a-4e03-89f4-244016474732	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-01 03:00:00+05:30
39f8cb84-d415-48b5-9c3b-4b3c3a851fc0	42dce331-6e1a-4e03-89f4-244016474732	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-01 03:00:00+05:30
ae888282-89db-4d1a-ae2e-b994c8168dd9	6c1676bc-d707-42b3-8889-89a00294ee3a	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-28 21:30:00+05:30
9bb494d3-8726-43f2-befd-d2a4cff8bf37	6c1676bc-d707-42b3-8889-89a00294ee3a	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-28 21:30:00+05:30
19bc3fb3-e0cf-4212-8781-919eaedd4191	6c1676bc-d707-42b3-8889-89a00294ee3a	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 02:00:00+05:30
9ac90e45-c57a-4a59-acf3-78e70a9099b3	6c1676bc-d707-42b3-8889-89a00294ee3a	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 02:00:00+05:30
d9b3e2c7-da6a-4357-8229-454edf98f008	6c1676bc-d707-42b3-8889-89a00294ee3a	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 02:00:00+05:30
700bdee2-0fb4-4d9e-ad26-00efef8e4193	6c1676bc-d707-42b3-8889-89a00294ee3a	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 02:00:00+05:30
c34d1e64-0c13-4b3b-b269-a788e63aa420	8fe13a80-341e-47bd-8c70-525a736c3135	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-24 21:30:00+05:30
2b6a9718-8e5b-4345-8d87-e8a6adeda505	8fe13a80-341e-47bd-8c70-525a736c3135	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-24 21:30:00+05:30
803a2e20-5384-4504-97b8-d794840650db	8fe13a80-341e-47bd-8c70-525a736c3135	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 22:30:00+05:30
d7c761e1-0ccb-4205-8220-a0757b1932ef	8fe13a80-341e-47bd-8c70-525a736c3135	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 22:30:00+05:30
791d3501-49ed-47bc-b55d-c699a37fbfc9	8fe13a80-341e-47bd-8c70-525a736c3135	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 22:30:00+05:30
8de57536-03ff-4b64-ae2a-b24786a4fe07	8fe13a80-341e-47bd-8c70-525a736c3135	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 22:30:00+05:30
d4b3af25-876d-416b-a2d3-dd7e00282251	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-24 21:30:00+05:30
5aa47a70-2fb9-43be-956c-a83e2ccec285	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-24 21:30:00+05:30
302ccd98-4b2f-420e-8151-f5276582efab	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-30 20:30:00+05:30
68c70c6a-93fd-48ff-9679-e6ca795cb76b	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-30 20:30:00+05:30
eb03ac79-53a0-46ad-8014-7adf11dbb6d4	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-30 20:30:00+05:30
0f1f94bf-3683-4bc9-8f32-b14a224a090f	dc11a5ef-8e00-4c15-a392-a690132670c1	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-21 21:30:00+05:30
a0c4aca3-49e4-424c-8cfd-d014de0ef9aa	dc11a5ef-8e00-4c15-a392-a690132670c1	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-21 21:30:00+05:30
fac7fe89-3894-4584-90ef-49a93d0c5682	dc11a5ef-8e00-4c15-a392-a690132670c1	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 04:00:00+05:30
65a4cd0d-848f-45ee-8f62-c6d326a67e6e	dc11a5ef-8e00-4c15-a392-a690132670c1	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 04:00:00+05:30
7e046478-8ab0-460c-97f3-8373a3b5841a	dc11a5ef-8e00-4c15-a392-a690132670c1	COMPLETED	INVOICED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 04:00:00+05:30
adfe3fd9-cbbb-43c9-9c3f-2ea331b17936	dc11a5ef-8e00-4c15-a392-a690132670c1	INVOICED	PAID	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 04:00:00+05:30
9d71ed96-53ed-4a98-962e-9efab1b6cc3f	1aa56061-762d-466d-9265-f13741345e0c	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-27 21:30:00+05:30
ca88728b-149b-48a5-827a-786e7ab5dc4f	1aa56061-762d-466d-9265-f13741345e0c	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-27 21:30:00+05:30
aa02bef8-a64c-4000-a64b-1d57f8695c1e	1aa56061-762d-466d-9265-f13741345e0c	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-01 23:30:00+05:30
52ba3b4f-63c2-48df-a268-717620789ed7	1aa56061-762d-466d-9265-f13741345e0c	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-01 23:30:00+05:30
652b0ab7-de52-4c07-bebb-e92888b46763	1aa56061-762d-466d-9265-f13741345e0c	COMPLETED	INVOICED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-01 23:30:00+05:30
f170d051-be2c-4d7d-8ac0-4eea1d2fbd4d	1aa56061-762d-466d-9265-f13741345e0c	INVOICED	PAID	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-01 23:30:00+05:30
19d283c3-80e2-4b86-8c69-bc973daa47fb	641e91e8-62b6-4218-96e9-8d14ada5c157	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-24 21:30:00+05:30
d7f17abe-1b82-4231-86b2-8fb2de318b38	641e91e8-62b6-4218-96e9-8d14ada5c157	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-24 21:30:00+05:30
a1edeb34-78b0-4b46-b158-1250e2949084	641e91e8-62b6-4218-96e9-8d14ada5c157	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-02 04:00:00+05:30
b4766d48-db11-4bd3-9566-c488085ad3e1	641e91e8-62b6-4218-96e9-8d14ada5c157	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-02 04:00:00+05:30
66bf041a-c577-4804-bec9-ce70c0bbd282	69c68664-5fe2-4777-9e39-8be5a779b618	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-27 21:30:00+05:30
82716562-d4c4-4453-a6d5-0d38b090ec8f	69c68664-5fe2-4777-9e39-8be5a779b618	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-27 21:30:00+05:30
3f918ce1-7c7a-49f2-91e0-b55dfa1e3115	69c68664-5fe2-4777-9e39-8be5a779b618	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-03 00:00:00+05:30
437b3deb-a696-4590-bd7c-ace7e0ca80d1	69c68664-5fe2-4777-9e39-8be5a779b618	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-03 00:00:00+05:30
5c4af9d6-e95f-469c-8073-f52f8cefa0db	a89e5544-5dc0-4373-9c5c-ea90f3206fb7	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-22 21:30:00+05:30
66645d04-e6fc-4d34-9112-c7b010e685d6	a89e5544-5dc0-4373-9c5c-ea90f3206fb7	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-22 21:30:00+05:30
b627f198-8eca-4de7-8004-430da2c12150	a89e5544-5dc0-4373-9c5c-ea90f3206fb7	SCHEDULED	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-03 01:30:00+05:30
2696a517-aaac-4761-9e8a-cf041d452526	a89e5544-5dc0-4373-9c5c-ea90f3206fb7	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-03 01:30:00+05:30
9644f694-b3f9-49a6-a655-c98c980c72c4	1b19baa9-df10-40ed-8fe7-b34432a47269	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-01 21:30:00+05:30
cbefa368-2c73-4f67-82c8-ed2fa27cbf03	1b19baa9-df10-40ed-8fe7-b34432a47269	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-01 21:30:00+05:30
e4a3a244-5c19-4c7b-8ade-f1f3000f0720	9b9fea19-4cad-48b5-98b0-b64d3a94fcc7	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-29 21:30:00+05:30
e3bdb3df-9c3e-4c36-adf6-e6d77c155ca6	6e7bf6ed-8cf1-46eb-8449-c70eb1837672	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-25 21:30:00+05:30
4238a408-5439-4901-ad6e-5bc9ee8215f2	6e7bf6ed-8cf1-46eb-8449-c70eb1837672	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-25 21:30:00+05:30
fa9d8083-34c7-4a48-b71b-faf45900e581	695dd643-3b5d-46e9-b0a3-d4002071f2c5	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-28 21:30:00+05:30
9aa90b99-84be-46ec-97c7-169f9fa6c334	695dd643-3b5d-46e9-b0a3-d4002071f2c5	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-28 21:30:00+05:30
38822ce8-d756-43f5-a5aa-aa6a18137a83	ba3836a7-7e72-4c7b-843b-ea8af5f88260	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-01 21:30:00+05:30
77fede43-874e-45a0-9166-a831742c0fff	ba3836a7-7e72-4c7b-843b-ea8af5f88260	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-01 21:30:00+05:30
5577f4e1-8e5f-46a1-aece-4ae0d77506ed	415fcfdb-0b8f-46ed-b430-f65e3aab6096	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-03 21:30:00+05:30
ea1c6ed4-d8e2-4241-bb76-f6a4543057e5	415fcfdb-0b8f-46ed-b430-f65e3aab6096	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-03 21:30:00+05:30
e053b1c0-96a0-4b69-822f-5d5eae53cbf9	0684e79f-0b92-4866-8967-6890af22ad0c	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-02 21:30:00+05:30
5038826f-3033-493d-92f5-33000e742d64	0684e79f-0b92-4866-8967-6890af22ad0c	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-02 21:30:00+05:30
38afac4e-ebef-4b90-855b-59b6f14f173f	20ca201f-35ef-4440-9563-9bc296ca06ea	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-28 21:30:00+05:30
cec6915c-681a-4c10-b598-52ba7003d8ae	20273d4b-da50-41b8-a048-e07038ecddaa	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-03 21:30:00+05:30
8d2e4f77-54e9-4c3e-8490-9edc9f027e1c	20273d4b-da50-41b8-a048-e07038ecddaa	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-03 21:30:00+05:30
6a8048e5-e6df-4969-8209-eb6b7a4c075e	6cb70a7e-cb11-446a-8993-96065a149b2f	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-06 21:30:00+05:30
e973cace-d3e9-4168-8166-af27d7d8d404	6cb70a7e-cb11-446a-8993-96065a149b2f	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-06 21:30:00+05:30
6799700f-b7ef-448b-b809-4e3b23cbb77a	44ee4abf-0435-4efa-a021-7be329fad059	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-11-28 21:30:00+05:30
871f07a1-fe6a-4750-9169-b86594d4c4fe	8714bf55-fbaa-47f4-9737-cefb460f6771	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-02 21:30:00+05:30
28012ee3-013d-480d-9798-8a9c41a4b290	8714bf55-fbaa-47f4-9737-cefb460f6771	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-02 21:30:00+05:30
6dc78449-17dd-449f-acfb-ce3b513889ae	f7d44722-f10f-4ac3-8efd-28a38e7a75e8	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-06 21:30:00+05:30
10390f85-55b5-4e15-a18f-078af3c591be	f7d44722-f10f-4ac3-8efd-28a38e7a75e8	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-06 21:30:00+05:30
e9189b6b-2a40-467b-b7c0-077718fe1df1	17bb1716-953b-4c56-8b04-6f89ca82be92	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-07 21:30:00+05:30
80e2251e-aebf-4e7a-bff5-2766833dc115	17bb1716-953b-4c56-8b04-6f89ca82be92	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-07 21:30:00+05:30
04c28702-f4c9-409c-a2a7-07024fcff175	35f7e12b-3b18-424a-9394-0db772768e33	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-02 21:30:00+05:30
953bd56f-8dc3-473b-8bed-84838fe125bb	35f7e12b-3b18-424a-9394-0db772768e33	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-02 21:30:00+05:30
3cb0a801-6c11-44bd-b7d8-d29aa381b493	f89fb1e2-f88f-4ee9-92b7-b9c2f8a64065	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-03 21:30:00+05:30
177dd8bb-f379-4a3d-bb2a-4ad277c34dfe	f89fb1e2-f88f-4ee9-92b7-b9c2f8a64065	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-03 21:30:00+05:30
0458352d-2f6b-460a-8387-b87fcab0d25f	6560c25c-d5b6-4be9-a64f-eace4f944e1f	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-07 21:30:00+05:30
7e635f6d-2dd3-472b-bb1a-d1b02753c66b	8d79d566-0ea8-4004-a84f-b78c5530b524	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 21:30:00+05:30
0d07452b-3a8c-4116-8b7a-c87231db1629	8d79d566-0ea8-4004-a84f-b78c5530b524	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 21:30:00+05:30
e9f6984c-cc9b-43b5-b03c-e0fd506b63f0	8993b071-ccf5-49b9-aed5-38529bd49b41	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-08 21:30:00+05:30
e3ec463b-6ab0-4218-a165-a657bf97d96d	8993b071-ccf5-49b9-aed5-38529bd49b41	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-08 21:30:00+05:30
4cb7714f-8b36-431a-916e-b7c0b7e24dea	a55b6a38-5a38-4d42-af92-be41267406c7	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-08 21:30:00+05:30
2e1151a2-9204-400d-9c14-5e39951d308b	7ae0dfa2-b699-4151-8123-7402a022ebb2	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-06 21:30:00+05:30
fa37b69d-967c-420f-9701-ea7cc76527ee	7ae0dfa2-b699-4151-8123-7402a022ebb2	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-06 21:30:00+05:30
582b9dbe-c2b8-4689-a3cd-86908f76ece5	4f23f717-39ec-458f-b72c-629662db32e5	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-09 21:30:00+05:30
ad56566f-f99a-471e-8883-c2f3343f4186	2438e5b5-4c52-406a-bd29-1aede485d28c	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-05 21:30:00+05:30
3b7362fd-ecf4-4d9e-81cf-fb9313a1daca	2438e5b5-4c52-406a-bd29-1aede485d28c	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-05 21:30:00+05:30
c2ec55a8-7716-4feb-bf2e-167170b217d1	76689bf0-7c7f-43b6-b9f0-a0a46838b877	\N	QUOTE	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-09 21:30:00+05:30
912c9fa6-7410-4f2c-88a9-b0d028b8cfbe	76689bf0-7c7f-43b6-b9f0-a0a46838b877	QUOTE	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-09 21:30:00+05:30
a99057bf-8e61-4961-b84e-8ccc580f8001	27b47456-a1ee-4d85-9bfa-ed6e0b880fcf	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-10 21:30:00+05:30
6dd96c84-9492-425f-a5b0-c364dda017a1	27b47456-a1ee-4d85-9bfa-ed6e0b880fcf	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-10 21:30:00+05:30
cc4298db-befd-4eb3-af3e-0e6509b82d17	f12b0197-5016-4d85-9f89-14ad134fa3b9	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-04 21:30:00+05:30
88aa4f97-aca9-4be3-92c0-a872fbed8c5b	8e59e46e-0941-413f-a1b1-d3baf7f92d75	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-04 21:30:00+05:30
a20ee670-bf84-40b3-9c78-1fbfd3030f58	0cb27d54-2d9d-4368-b737-1903d9d0cffe	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-12 21:30:00+05:30
06f06b1f-f0e7-4f01-8d24-95e4d6db2157	0cb27d54-2d9d-4368-b737-1903d9d0cffe	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-12 21:30:00+05:30
e63202c8-add4-40cc-99ab-42283f2ac4a6	a65a38bc-ae47-4317-bc4a-5d6b4ab9fa8a	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-07 21:30:00+05:30
19ad70fa-170b-4e7c-952b-6c543d89281c	a65a38bc-ae47-4317-bc4a-5d6b4ab9fa8a	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-07 21:30:00+05:30
69f2325d-972c-4d5d-a307-0b4294f97134	861bef3f-6c54-4cec-9e4a-8e562964ba37	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-12 21:30:00+05:30
22fb7482-730c-43cb-80f8-d50b1159f6af	861bef3f-6c54-4cec-9e4a-8e562964ba37	QUOTE	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-12 21:30:00+05:30
62324fe9-d814-42f1-af47-7bdb072ab9e1	762cb52e-3a05-41c1-8d46-9dbab7b3d689	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-09 15:49:26.901+05:30
75d0fe17-ebea-40d9-9f6d-66bafad5bad4	f8b7fb38-d02e-4597-a30f-6b9b84b0ed7e	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-09 15:49:50.909+05:30
008d4949-65d3-44fd-80a7-fafa6c0f9a29	f8b7fb38-d02e-4597-a30f-6b9b84b0ed7e	QUOTE	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-09 15:49:51.335+05:30
59da1760-9f40-4dcb-aa54-2a96bfb00399	f8b7fb38-d02e-4597-a30f-6b9b84b0ed7e	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-09 15:49:51.691+05:30
3ed8bfcc-7e25-473f-bc72-56828a659494	fc5f65fa-7ea6-4355-aa58-3e0f2ff49476	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-09 15:50:00.208+05:30
1d9b55b1-1606-4a94-be27-aea09e6c7fd8	fc5f65fa-7ea6-4355-aa58-3e0f2ff49476	QUOTE	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-09 15:50:00.69+05:30
acb99261-5245-461a-bd54-3e36f1677288	fc5f65fa-7ea6-4355-aa58-3e0f2ff49476	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-09 15:50:00.905+05:30
7509c23a-9b90-41d5-a348-eb201ddd7969	5f4094fe-b436-40dd-917b-3edee1055393	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-09 15:50:29.711+05:30
c5effd94-a39b-4a05-8270-6aa0f43717a5	5f4094fe-b436-40dd-917b-3edee1055393	QUOTE	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-09 15:50:30.208+05:30
fe470978-162f-4e0f-9e24-149daf9c9ac8	5f4094fe-b436-40dd-917b-3edee1055393	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-09 15:50:30.534+05:30
1c23aade-68fa-4c8f-8d6b-fed97c84e1ec	6f77598e-cbae-479a-9b9c-f678cfe4f8b3	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-09 15:51:22.182+05:30
37981ba2-27ec-404e-8f3c-81c246470ebf	6f77598e-cbae-479a-9b9c-f678cfe4f8b3	QUOTE	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-09 15:51:24.636+05:30
953f1fd9-826d-47d9-a987-bb9250325f28	6f77598e-cbae-479a-9b9c-f678cfe4f8b3	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-09 15:51:24.857+05:30
09e25269-7387-4db8-8320-c0f9aec7ddfd	2da3c253-4a58-4201-8ec1-ee698abb8fcc	\N	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-10 15:51:30.605+05:30
4af91dd4-13fe-4cad-b002-da304b8f6a35	2da3c253-4a58-4201-8ec1-ee698abb8fcc	SCHEDULED	IN_PROGRESS	\N	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2026-12-10 15:51:34.985+05:30
e59990df-9df0-4913-9f75-8f9c161b331d	2da3c253-4a58-4201-8ec1-ee698abb8fcc	IN_PROGRESS	COMPLETED	\N	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2026-12-10 15:51:35.101+05:30
101014cf-21aa-43f7-a59c-f40f73d0fb10	aed23fd1-03fb-4a4f-b655-1def72e67a7a	\N	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-10 15:51:43.486+05:30
8d46aa38-c99e-4c08-99b3-67a1c1dc023a	aed23fd1-03fb-4a4f-b655-1def72e67a7a	SCHEDULED	IN_PROGRESS	\N	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2026-12-10 15:51:46.458+05:30
85e52651-88d0-46fb-b7cb-95fd72a0de9a	aed23fd1-03fb-4a4f-b655-1def72e67a7a	IN_PROGRESS	COMPLETED	\N	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2026-12-10 15:51:46.626+05:30
8506687e-cc89-49f2-a42b-ad0d2dfa6e3f	aed23fd1-03fb-4a4f-b655-1def72e67a7a	COMPLETED	INVOICED	Invoice #58	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-11 15:18:06.822+05:30
036d7736-9956-4074-a519-666f65fc52ed	aed23fd1-03fb-4a4f-b655-1def72e67a7a	INVOICED	COMPLETED	Invoice #58 voided: Test invoice (e2e)	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-11 15:18:08.837+05:30
a50c3800-065b-45ea-ad9c-09d05ca2afd1	aed23fd1-03fb-4a4f-b655-1def72e67a7a	COMPLETED	INVOICED	Invoice #59	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-11 15:18:17.09+05:30
d39c42ed-f804-4bf1-a878-b46b67980790	aed23fd1-03fb-4a4f-b655-1def72e67a7a	INVOICED	COMPLETED	Invoice #59 voided: Test invoice (e2e)	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-11 15:18:18.252+05:30
633fc8f2-c321-4eec-a49f-562af179190f	aed23fd1-03fb-4a4f-b655-1def72e67a7a	COMPLETED	INVOICED	Invoice #60	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:21:57.398+05:30
a183bca5-66fe-4aa6-99f5-3774cb5d1f9d	aed23fd1-03fb-4a4f-b655-1def72e67a7a	INVOICED	COMPLETED	Invoice #60 voided: Test invoice (e2e)	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:21:59.508+05:30
bcf44cc2-c436-48f3-a8df-099ac5dbe9dd	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	INVOICED	PAID	Invoice #55 paid	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:22:08.135+05:30
895b961e-d2e1-4f0e-a80f-bcd6b8afb7ce	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	PAID	INVOICED	Payment voided: Test payment (e2e)	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:22:08.42+05:30
39316b57-612d-43b9-bcff-a36f8559bbf9	aed23fd1-03fb-4a4f-b655-1def72e67a7a	COMPLETED	INVOICED	Invoice #61	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:22:15.702+05:30
62ce36ab-9fc4-4725-bd1e-f79dfb947ac8	aed23fd1-03fb-4a4f-b655-1def72e67a7a	INVOICED	COMPLETED	Invoice #61 voided: Test invoice (e2e)	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:22:16.492+05:30
2ccabf27-2753-4581-a924-00a09705b95a	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	INVOICED	PAID	Invoice #55 paid	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:22:23.055+05:30
c2812b2f-9392-4500-890e-d08b658c581d	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	INVOICED	PAID	Invoice #46 paid	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:22:42.213+05:30
c5f91612-ba62-47e7-aac2-da7392535db8	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	PAID	INVOICED	Payment voided: Test payment (e2e)	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:22:42.506+05:30
72f17fc8-ab6d-4c8b-a125-f9789cf3b065	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	INVOICED	PAID	Invoice #46 paid	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:24:16.898+05:30
8afd9c3e-af5d-4724-afcd-c792e6722ef0	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	PAID	INVOICED	Payment voided: Test payment (e2e)	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:24:17.234+05:30
c8ab14fe-9ac5-4ab1-bf02-8aa258e258ba	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	INVOICED	PAID	Invoice #46 paid	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:24:24.068+05:30
eb63fa59-fd95-4abf-a9c6-f41dd31ef401	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	PAID	INVOICED	Payment voided: Test payment (e2e)	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:24:24.444+05:30
69a97816-0868-4ad2-83f8-4e058aeff2ae	58662fdc-372a-4e68-bed6-45596eae630a	INVOICED	PAID	Invoice #48 paid	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-14 16:40:08.434+05:30
0297d220-89a2-4d1b-96b0-fc4f1c2b519a	ad823400-61d1-4929-ba47-12d4df5ce747	INVOICED	PAID	Invoice #42 paid	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-14 16:58:43.319+05:30
742d206e-4c4c-4795-afe6-d4765740eba0	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	PAID	INVOICED	Payment voided: Reset after testing	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-14 17:08:43.637+05:30
10946c66-9fa7-4322-852b-a4b504b8e627	58662fdc-372a-4e68-bed6-45596eae630a	PAID	INVOICED	Payment voided: Reset after testing	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-14 17:08:43.725+05:30
793b8480-e5b9-4294-978d-d584786383f3	ad823400-61d1-4929-ba47-12d4df5ce747	PAID	INVOICED	Payment voided: Reset after testing	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-14 17:08:43.806+05:30
c49b6397-44e3-4d66-9057-f0b50f53e04b	80ecbf83-bef2-4d38-a472-a0c6d90c43c0	\N	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:09:13.409+05:30
e5347f52-f765-4cf3-ae4b-83ac34c2ebb6	5db78731-6330-40fa-9eaf-af24f8b865dd	\N	SCHEDULED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:09:13.446+05:30
c2056a18-28fd-4c0c-9935-951bdf466b4f	5db78731-6330-40fa-9eaf-af24f8b865dd	SCHEDULED	IN_PROGRESS	\N	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2026-12-16 16:09:24.584+05:30
68524ab7-8ca7-4033-a7d3-21b13bb038e8	80ecbf83-bef2-4d38-a472-a0c6d90c43c0	SCHEDULED	IN_PROGRESS	\N	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2026-12-16 16:09:24.59+05:30
cbc0838f-bb92-414e-8494-44825ecbcd65	80ecbf83-bef2-4d38-a472-a0c6d90c43c0	IN_PROGRESS	COMPLETED	\N	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2026-12-16 16:09:25.426+05:30
9ddc1b08-5f90-4a43-ae81-8beb74df8670	5db78731-6330-40fa-9eaf-af24f8b865dd	IN_PROGRESS	COMPLETED	\N	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2026-12-16 16:09:25.426+05:30
30c5d769-945e-4ae0-9c67-40f8b9207b89	e9a3438f-fbea-42ed-8c2b-6dc90379aa95	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:09:28.189+05:30
7008be6e-a7ec-4978-a44d-f4ad60318215	0ec7143f-6f56-47a2-82c1-5b5b5279848d	\N	QUOTE	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:09:28.32+05:30
b84bc232-1a21-44e3-96bc-e7c54a2906fe	0ec7143f-6f56-47a2-82c1-5b5b5279848d	QUOTE	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:09:30.82+05:30
4d7a4cde-ee71-430e-88ac-5fffbd2e06b3	0ec7143f-6f56-47a2-82c1-5b5b5279848d	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:09:31.17+05:30
71e7e1bb-1a06-41ba-bf28-dcf256d0fee5	e9a3438f-fbea-42ed-8c2b-6dc90379aa95	QUOTE	IN_PROGRESS	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:09:31.319+05:30
03f178ad-3e06-478f-89f0-8f6b909710ee	e9a3438f-fbea-42ed-8c2b-6dc90379aa95	IN_PROGRESS	COMPLETED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:09:32.066+05:30
7863a728-80a1-4914-931c-99baa0f94988	96c2a377-af03-4cfc-b426-2829bc508a5b	\N	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:25.807+05:30
e23ec114-52ed-4d13-a88d-1efcd9c30f10	96c2a377-af03-4cfc-b426-2829bc508a5b	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:25.867+05:30
ab8c9eea-846a-4219-9457-852104e8d3d9	96c2a377-af03-4cfc-b426-2829bc508a5b	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:25.892+05:30
db3eb7f1-8e8d-44bd-a457-1a0772053236	96c2a377-af03-4cfc-b426-2829bc508a5b	COMPLETED	INVOICED	Invoice #62	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:25.964+05:30
5ca34e4b-40b6-47b0-a910-0057db3a2e5b	96c2a377-af03-4cfc-b426-2829bc508a5b	INVOICED	PAID	Invoice #62 paid	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.019+05:30
b149b480-6f7a-43da-a89d-0d822ea2cd43	29f92bbf-fd8f-45bf-9b60-671d4190d48e	\N	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.064+05:30
7775bb24-5a36-4bef-a03d-5c7d02efe394	29f92bbf-fd8f-45bf-9b60-671d4190d48e	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.097+05:30
5d0e747e-432b-4381-b080-7c022d37cfee	29f92bbf-fd8f-45bf-9b60-671d4190d48e	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.119+05:30
ee73984d-18e8-4c90-865b-120ccd32e992	29f92bbf-fd8f-45bf-9b60-671d4190d48e	COMPLETED	INVOICED	Invoice #63	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.164+05:30
48ebfd2e-e169-4e0c-a275-928f90970a7a	29f92bbf-fd8f-45bf-9b60-671d4190d48e	INVOICED	PAID	Invoice #63 paid	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.2+05:30
2f2ae3ca-9b83-4142-8298-8dd45f589d43	6457487b-ce3b-404f-b467-4b11286cdf3f	\N	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.233+05:30
10048ce2-29af-4a00-ad50-bbb26e9ce35c	6457487b-ce3b-404f-b467-4b11286cdf3f	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.254+05:30
f3441e4e-d3b3-415d-a805-510874dec696	6457487b-ce3b-404f-b467-4b11286cdf3f	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.272+05:30
0f35b29b-ec0d-4fb8-8783-2186b36347f0	6457487b-ce3b-404f-b467-4b11286cdf3f	COMPLETED	INVOICED	Invoice #64	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.308+05:30
1522a502-acb6-4301-a882-66b3d8fdde62	8a0089fa-bce4-4587-81a2-f5613dd32330	\N	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.341+05:30
e2e64652-e456-401f-92a9-1033b10ff2a0	8a0089fa-bce4-4587-81a2-f5613dd32330	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.36+05:30
8cee9028-a1f7-4fd8-b363-787c3a8ea606	8a0089fa-bce4-4587-81a2-f5613dd32330	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.377+05:30
5c151318-5047-4c82-9e7f-ff440a9b5f6f	8a0089fa-bce4-4587-81a2-f5613dd32330	COMPLETED	INVOICED	Invoice #65	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.403+05:30
388b0f73-a24b-46d7-bda0-fad45189fe72	8a0089fa-bce4-4587-81a2-f5613dd32330	INVOICED	PAID	Invoice #65 paid	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.43+05:30
9d112e30-1f2d-4614-b27c-24021380a02e	6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	\N	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.46+05:30
a46998c0-8e29-46f8-8f6a-6518f712d25f	6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.478+05:30
bbdd2fec-aedb-40e4-b74c-33b33669cd06	6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.495+05:30
adefa4ac-12eb-42f9-be94-c3425504859f	6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	COMPLETED	INVOICED	Invoice #66	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.527+05:30
51dfba50-addf-4587-82f2-4ce2788cd588	7c53f8ba-07a4-494e-898f-f43c00e02ad9	\N	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.559+05:30
a7226996-5aaf-4e13-9832-8bab17dd56f5	7c53f8ba-07a4-494e-898f-f43c00e02ad9	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.578+05:30
23821e2e-00c2-427c-9fcf-9ba4dcc51e4f	7c53f8ba-07a4-494e-898f-f43c00e02ad9	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.596+05:30
77bbc432-7efa-4df9-b24b-7757a077d44d	7c53f8ba-07a4-494e-898f-f43c00e02ad9	COMPLETED	INVOICED	Invoice #67	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.626+05:30
7c0a2bf3-36c6-4d3a-bcd3-f2c3d95e6978	7c53f8ba-07a4-494e-898f-f43c00e02ad9	INVOICED	PAID	Invoice #67 paid	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.651+05:30
1a0fcab8-3068-45d2-999d-a9429b26af14	4bf19422-e396-49fc-9298-55e9fe1c40c8	\N	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.683+05:30
7918b19c-2b11-4ea7-8888-f6e9e13c607d	4bf19422-e396-49fc-9298-55e9fe1c40c8	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.707+05:30
9d7df740-5314-476a-b168-4d8145cdf532	4bf19422-e396-49fc-9298-55e9fe1c40c8	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.726+05:30
6e9cacb8-4704-4383-ad47-dc25ac6807ef	4bf19422-e396-49fc-9298-55e9fe1c40c8	COMPLETED	INVOICED	Invoice #68	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.757+05:30
52dd2b09-137d-4657-a258-10fcdb3d6e23	2cac6eaa-d694-474b-9296-3f95454871e2	\N	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.788+05:30
c881f759-471a-4da5-80ab-d439083a4ff8	2cac6eaa-d694-474b-9296-3f95454871e2	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.807+05:30
19b676d2-0f1d-4e5e-a8b6-f10f274a88a3	2cac6eaa-d694-474b-9296-3f95454871e2	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.824+05:30
761e458d-3b8a-45c7-b46b-ca8babc31693	2cac6eaa-d694-474b-9296-3f95454871e2	COMPLETED	INVOICED	Invoice #69	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.85+05:30
37b111cd-6a18-44c8-afc3-d81fca540e03	2cac6eaa-d694-474b-9296-3f95454871e2	INVOICED	PAID	Invoice #69 paid	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.874+05:30
cb7ebe0a-3def-41b3-a3ae-3a49fb6b330e	357f71f5-6708-4f75-a28b-b1e871e887d9	\N	SCHEDULED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.905+05:30
d60d9afe-3c66-4558-a365-2255a7681044	357f71f5-6708-4f75-a28b-b1e871e887d9	SCHEDULED	IN_PROGRESS	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.926+05:30
eb4073cb-de0b-4ca9-b6d7-bc285af16944	357f71f5-6708-4f75-a28b-b1e871e887d9	IN_PROGRESS	COMPLETED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.944+05:30
f70681cc-81ca-4fdf-b36c-e6f1decad71f	357f71f5-6708-4f75-a28b-b1e871e887d9	COMPLETED	INVOICED	Invoice #70	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.97+05:30
\.


--
-- Data for Name: jobs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.jobs (id, number, location_id, customer_id, vehicle_id, status, price_tier_id, po_number, customer_gst_number, scheduled_start, scheduled_end, is_drop_off, assigned_user_id, customer_notes, subtotal_cents, tax_cents, total_cents, quote_expires_at, started_at, completed_at, cancelled_at, cancel_reason, created_by_id, legacy_ref, created_at, updated_at, deleted_at) FROM stdin;
89b3a26d-8e4e-4ed4-992f-96e690f6e26f	1	e1774a18-9527-4061-af9f-3b85bb0f0529	01ae4087-bd50-43a9-98e8-dad55f52645b	8ba1e0e2-d1f9-4035-9011-6c2201a8b270	PAID	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-706635	574020928 RT0001	2026-09-18 22:30:00+05:30	2026-09-18 23:30:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	46780	2339	49119	\N	2026-09-18 22:30:00+05:30	2026-09-18 23:30:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-09-08 20:30:00+05:30	2026-12-02 13:01:13.867+05:30	\N
62799683-0b95-4d2d-8b84-a9251f93da1a	2	2c4ea051-0eab-4189-891e-0ce4326326bb	17fdd329-8b54-42fd-8e62-2779421113f1	2771de1d-2da4-4b0c-8dba-0cb54aa2cd7c	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-09-19 02:00:00+05:30	2026-09-19 04:00:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	98700	4935	103635	\N	2026-09-19 02:00:00+05:30	2026-09-19 04:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-09-09 20:30:00+05:30	2026-12-02 13:01:13.895+05:30	\N
4357044d-576b-4198-9df9-d0bef1164f14	3	2c4ea051-0eab-4189-891e-0ce4326326bb	3bf68700-c3ea-43fb-8225-e264888d7d36	57990031-deb4-44d1-a9f5-dbdf56bd2dea	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-09-23 23:30:00+05:30	2026-09-24 00:30:00+05:30	t	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	51700	2585	54285	\N	2026-09-23 23:30:00+05:30	2026-09-24 00:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-09-18 20:30:00+05:30	2026-12-02 13:01:13.913+05:30	\N
b56cea0a-e7db-4887-814b-64269f74a87a	4	2c4ea051-0eab-4189-891e-0ce4326326bb	4ee85f56-19b8-47e0-8a54-abfa2a8386d8	166eee51-5c73-480a-9dc8-801cdcbd8f39	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-09-25 01:00:00+05:30	2026-09-25 02:00:00+05:30	t	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	5900	295	6195	\N	2026-09-25 01:00:00+05:30	2026-09-25 02:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-09-21 20:30:00+05:30	2026-12-02 13:01:13.922+05:30	\N
eda2ad2a-563c-4e3c-81de-7178f051adf7	5	2c4ea051-0eab-4189-891e-0ce4326326bb	5bc7b2de-60db-400e-af5f-0d03848a47b6	d102e98e-327c-4714-96f3-85c7d91cd7d4	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-09-25 00:30:00+05:30	2026-09-25 02:30:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	118800	5940	124740	\N	2026-09-25 00:30:00+05:30	2026-09-25 02:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-09-20 20:30:00+05:30	2026-12-02 13:01:13.933+05:30	\N
04e942b4-ffcb-4a2e-8a5f-4403ed2dfc5f	6	2c4ea051-0eab-4189-891e-0ce4326326bb	9777f9c8-23f4-4704-ab43-448f68b66477	d39d62c4-2da5-4e24-bce2-e816e80773dd	CANCELLED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-940131	554170656 RT0001	2026-09-25 23:30:00+05:30	2026-09-26 01:30:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	78065	3903	81968	\N	\N	\N	2026-09-24 22:30:00+05:30	Customer rescheduled with insurer	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-09-19 20:30:00+05:30	2026-12-02 13:01:13.943+05:30	\N
b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	7	2c4ea051-0eab-4189-891e-0ce4326326bb	4d11988b-ba42-4c7b-bf84-5c1608e4b547	bb507412-ff15-4944-b242-c96e42a7325c	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-09-28 20:30:00+05:30	2026-09-28 22:30:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	105700	5285	110985	\N	2026-09-28 20:30:00+05:30	2026-09-28 22:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-09-19 20:30:00+05:30	2026-12-02 13:01:13.948+05:30	\N
ce8ebe6c-e1c0-432b-965a-12759856e6a7	8	2c4ea051-0eab-4189-891e-0ce4326326bb	4ca43d02-080c-48db-bf17-0364e0499124	406c772b-ad1b-4757-bd59-686ad6853862	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-09-28 19:30:00+05:30	2026-09-28 21:30:00+05:30	t	560149fc-7114-4c5c-80ae-c686b0891c84	\N	73800	3690	77490	\N	2026-09-28 19:30:00+05:30	2026-09-28 21:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-09-24 20:30:00+05:30	2026-12-02 13:01:13.957+05:30	\N
d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	9	2c4ea051-0eab-4189-891e-0ce4326326bb	00de9948-6706-40c6-9757-5c78160d6f64	71028410-29de-41d4-b231-8803f625f9ec	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-04 02:30:00+05:30	2026-10-04 04:30:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	68800	3440	72240	\N	2026-10-04 02:30:00+05:30	2026-10-04 04:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-09-29 20:30:00+05:30	2026-12-02 13:01:13.967+05:30	\N
4bcb0d91-384a-46f5-b35c-e0bbfdfa40e5	10	2c4ea051-0eab-4189-891e-0ce4326326bb	a2b6084b-7f96-4d34-9507-5a724d21c281	e08f9079-5649-4046-9c18-ff935baac672	QUOTE	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	\N	568603417 RT0001	2026-10-05 22:30:00+05:30	2026-10-05 23:30:00+05:30	f	\N	\N	5015	251	5266	2026-11-05 05:30:00+05:30	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-01 20:30:00+05:30	2026-12-02 13:01:13.975+05:30	\N
bca9eabf-95ae-446e-b985-bc7bfbd79fdb	11	2c4ea051-0eab-4189-891e-0ce4326326bb	3bf68700-c3ea-43fb-8225-e264888d7d36	57990031-deb4-44d1-a9f5-dbdf56bd2dea	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-06 01:00:00+05:30	2026-10-06 02:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	51700	2585	54285	\N	2026-10-06 01:00:00+05:30	2026-10-06 02:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-09-25 20:30:00+05:30	2026-12-02 13:01:13.978+05:30	\N
05e4b481-4d7e-4ad8-9419-27ade94eca47	12	2c4ea051-0eab-4189-891e-0ce4326326bb	140ea1dd-2c8f-4d87-87b0-be42b5c0ac7a	36f8999c-3dd1-4e35-aec9-81c5d5c0ae51	CANCELLED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-06 00:30:00+05:30	2026-10-06 01:30:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	8900	445	9345	\N	\N	\N	2026-10-04 22:30:00+05:30	Customer rescheduled with insurer	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-09-29 20:30:00+05:30	2026-12-02 13:01:13.986+05:30	\N
25ffa61a-60a5-476f-b74f-21f03d58d467	13	2c4ea051-0eab-4189-891e-0ce4326326bb	5bc7b2de-60db-400e-af5f-0d03848a47b6	d102e98e-327c-4714-96f3-85c7d91cd7d4	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-07 01:30:00+05:30	2026-10-07 03:30:00+05:30	t	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	81800	4090	85890	\N	2026-10-07 01:30:00+05:30	2026-10-07 03:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-09-29 20:30:00+05:30	2026-12-02 13:01:13.989+05:30	\N
64183b13-5a34-4edb-9400-632f148e4e8b	14	2c4ea051-0eab-4189-891e-0ce4326326bb	5b81d201-be09-49d7-97a9-fdd676ee61bf	dc677b6f-aff6-4d85-ac4e-53d433cea64d	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-07 21:00:00+05:30	2026-10-07 23:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	104700	5235	109935	\N	2026-10-07 21:00:00+05:30	2026-10-07 23:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-09-28 20:30:00+05:30	2026-12-02 13:01:14+05:30	\N
f87ecdf9-27d4-403a-b16d-7966dbc0eb52	15	2c4ea051-0eab-4189-891e-0ce4326326bb	5bc7b2de-60db-400e-af5f-0d03848a47b6	d102e98e-327c-4714-96f3-85c7d91cd7d4	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-08 21:30:00+05:30	2026-10-08 22:30:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	11900	595	12495	\N	2026-10-08 21:30:00+05:30	2026-10-08 22:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-05 20:30:00+05:30	2026-12-02 13:01:14.009+05:30	\N
8bedc373-5d60-4bd9-abe1-4505c2d0c729	16	2c4ea051-0eab-4189-891e-0ce4326326bb	4d11988b-ba42-4c7b-bf84-5c1608e4b547	bb507412-ff15-4944-b242-c96e42a7325c	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-09 22:00:00+05:30	2026-10-10 00:00:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	101700	5085	106785	\N	2026-10-09 22:00:00+05:30	2026-10-10 00:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-02 20:30:00+05:30	2026-12-02 13:01:14.017+05:30	\N
c0f629b8-8450-4a17-bf9f-4292a12033b3	17	e1774a18-9527-4061-af9f-3b85bb0f0529	5bc7b2de-60db-400e-af5f-0d03848a47b6	d102e98e-327c-4714-96f3-85c7d91cd7d4	QUOTE	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	\N	\N	t	\N	\N	84800	4240	89040	2026-11-10 05:30:00+05:30	\N	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-10-04 20:30:00+05:30	2026-12-02 13:01:14.027+05:30	\N
5946509e-f88f-431b-9b40-0752cb627a5d	18	2c4ea051-0eab-4189-891e-0ce4326326bb	5b81d201-be09-49d7-97a9-fdd676ee61bf	dc677b6f-aff6-4d85-ac4e-53d433cea64d	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-10 19:30:00+05:30	2026-10-10 21:30:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	84800	4240	89040	\N	2026-10-10 19:30:00+05:30	2026-10-10 21:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-03 20:30:00+05:30	2026-12-02 13:01:14.031+05:30	\N
14b650a8-7a35-4a23-8255-9c4e21abf8ac	19	e1774a18-9527-4061-af9f-3b85bb0f0529	140ea1dd-2c8f-4d87-87b0-be42b5c0ac7a	36f8999c-3dd1-4e35-aec9-81c5d5c0ae51	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-13 02:30:00+05:30	2026-10-13 03:30:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	51700	2585	54285	\N	2026-10-13 02:30:00+05:30	2026-10-13 03:30:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-10-11 20:30:00+05:30	2026-12-02 13:01:14.04+05:30	\N
864b53a9-ef6a-4b31-be7b-b48a719e5663	20	2c4ea051-0eab-4189-891e-0ce4326326bb	3bf68700-c3ea-43fb-8225-e264888d7d36	57990031-deb4-44d1-a9f5-dbdf56bd2dea	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-15 02:30:00+05:30	2026-10-15 03:30:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	8900	445	9345	\N	2026-10-15 02:30:00+05:30	2026-10-15 03:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-12 20:30:00+05:30	2026-12-02 13:01:14.049+05:30	\N
27dcab39-0a18-4306-af8a-ba9c367ecfe3	21	e1774a18-9527-4061-af9f-3b85bb0f0529	5b81d201-be09-49d7-97a9-fdd676ee61bf	dc677b6f-aff6-4d85-ac4e-53d433cea64d	CANCELLED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-14 22:30:00+05:30	2026-10-15 00:30:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	121700	6085	127785	\N	\N	\N	2026-10-13 22:30:00+05:30	Customer rescheduled with insurer	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-10-06 20:30:00+05:30	2026-12-02 13:01:14.057+05:30	\N
c05ee3a4-c436-4e3d-9af9-004754f50c6f	22	2c4ea051-0eab-4189-891e-0ce4326326bb	cc2cd27f-9187-45a7-bfd3-ad1bef5283ba	012d5861-f596-4f33-a67a-457e8d568dc8	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-15 21:30:00+05:30	2026-10-15 23:30:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	105700	5285	110985	\N	2026-10-15 21:30:00+05:30	2026-10-15 23:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-13 20:30:00+05:30	2026-12-02 13:01:14.061+05:30	\N
7d98a213-e69b-4aaf-beea-ed5a4d003274	23	2c4ea051-0eab-4189-891e-0ce4326326bb	2a6552f3-b970-4601-9fb5-69c6bdfb2fd0	35a6d3df-5ea0-4998-a678-5bfe1d6e2bac	PAID	617a5ded-b055-4994-9a7e-00731b4b271f	PO-575658	955187753 RT0001	2026-10-17 03:00:00+05:30	2026-10-17 05:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	123070	6155	129225	\N	2026-10-17 03:00:00+05:30	2026-10-17 05:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-15 20:30:00+05:30	2026-12-02 13:01:14.07+05:30	\N
94fe133f-d266-4cf2-98cc-264641ca1f36	24	2c4ea051-0eab-4189-891e-0ce4326326bb	3bf68700-c3ea-43fb-8225-e264888d7d36	57990031-deb4-44d1-a9f5-dbdf56bd2dea	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-19 20:30:00+05:30	2026-10-19 22:30:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	76800	3840	80640	\N	2026-10-19 20:30:00+05:30	2026-10-19 22:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-17 20:30:00+05:30	2026-12-02 13:01:14.077+05:30	\N
16075c7d-2f00-42ec-97f1-c46c4d57671d	25	2c4ea051-0eab-4189-891e-0ce4326326bb	3bf68700-c3ea-43fb-8225-e264888d7d36	57990031-deb4-44d1-a9f5-dbdf56bd2dea	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-20 01:30:00+05:30	2026-10-20 02:30:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	5900	295	6195	\N	2026-10-20 01:30:00+05:30	2026-10-20 02:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-10 20:30:00+05:30	2026-12-02 13:01:14.084+05:30	\N
ec340473-8c04-4d15-a597-d4548bfb0052	26	e1774a18-9527-4061-af9f-3b85bb0f0529	01ae4087-bd50-43a9-98e8-dad55f52645b	3a29154f-4cfc-48b8-9601-872ef0d4c701	PAID	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-179784	574020928 RT0001	2026-10-19 22:00:00+05:30	2026-10-20 00:00:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	111090	5555	116645	\N	2026-10-19 22:00:00+05:30	2026-10-20 00:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-10-10 20:30:00+05:30	2026-12-02 13:01:14.092+05:30	\N
9ae55224-39e0-42cf-b67d-f69643bf565a	27	2c4ea051-0eab-4189-891e-0ce4326326bb	8a3fc0e7-50de-4495-a255-bfae92bf81be	fa39b0d2-9fcc-41b9-96e0-a37d6314afff	CANCELLED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-21 02:00:00+05:30	2026-10-21 04:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	111700	5585	117285	\N	\N	\N	2026-10-19 22:30:00+05:30	Customer rescheduled with insurer	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-13 20:30:00+05:30	2026-12-02 13:01:14.098+05:30	\N
a2e67927-2e37-4e68-8db9-cbe356df9f49	28	2c4ea051-0eab-4189-891e-0ce4326326bb	cc2cd27f-9187-45a7-bfd3-ad1bef5283ba	012d5861-f596-4f33-a67a-457e8d568dc8	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-22 20:00:00+05:30	2026-10-22 22:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	118800	5940	124740	\N	2026-10-22 20:00:00+05:30	2026-10-22 22:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-12 20:30:00+05:30	2026-12-02 13:01:14.102+05:30	\N
94f5ae2e-7638-4ecb-8e61-7c114b022526	29	2c4ea051-0eab-4189-891e-0ce4326326bb	fcdc71de-ed25-4dc3-8a0f-3b7e728115a6	56f27723-a04f-4bf3-ab11-31602cf3ef58	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-24 22:00:00+05:30	2026-10-25 00:00:00+05:30	t	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	132800	6640	139440	\N	2026-10-24 22:00:00+05:30	2026-10-25 00:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-21 20:30:00+05:30	2026-12-02 13:01:14.111+05:30	\N
0e07495c-95c7-4177-a25c-ca0a94448d93	30	2c4ea051-0eab-4189-891e-0ce4326326bb	9777f9c8-23f4-4704-ab43-448f68b66477	404bd76c-4596-4924-871d-b1b0cb8d2b00	PAID	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-958994	554170656 RT0001	2026-10-26 21:30:00+05:30	2026-10-26 22:30:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	46780	2339	49119	\N	2026-10-26 21:30:00+05:30	2026-10-26 22:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-23 20:30:00+05:30	2026-12-02 13:01:14.119+05:30	\N
b97ebd32-b50c-4fc8-803d-e777da3ef176	31	2c4ea051-0eab-4189-891e-0ce4326326bb	4ca43d02-080c-48db-bf17-0364e0499124	406c772b-ad1b-4757-bd59-686ad6853862	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-28 01:00:00+05:30	2026-10-28 03:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	162700	8135	170835	\N	2026-10-28 01:00:00+05:30	2026-10-28 03:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-23 20:30:00+05:30	2026-12-02 13:01:14.124+05:30	\N
7cf68160-111f-47ab-a298-4f9b635b9704	32	2c4ea051-0eab-4189-891e-0ce4326326bb	140ea1dd-2c8f-4d87-87b0-be42b5c0ac7a	36f8999c-3dd1-4e35-aec9-81c5d5c0ae51	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-10-28 22:30:00+05:30	2026-10-29 00:30:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	144700	7235	151935	\N	2026-10-28 22:30:00+05:30	2026-10-29 00:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-27 20:30:00+05:30	2026-12-02 13:01:14.133+05:30	\N
66408651-cf27-4912-8425-f8f79b94678f	33	2c4ea051-0eab-4189-891e-0ce4326326bb	a240a5ea-6d0f-4d68-ac36-58aab32f8a51	7366ef2f-aa78-4db5-91ef-94381c86b7f7	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-01 00:30:00+05:30	2026-11-01 02:30:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	81800	4090	85890	\N	2026-11-01 00:30:00+05:30	2026-11-01 02:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-22 20:30:00+05:30	2026-12-02 13:01:14.142+05:30	\N
45c20def-fa1c-40e2-8e3e-664617fe81ef	34	2c4ea051-0eab-4189-891e-0ce4326326bb	4ca43d02-080c-48db-bf17-0364e0499124	406c772b-ad1b-4757-bd59-686ad6853862	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-03 02:30:00+05:30	2026-11-03 03:30:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	5900	295	6195	\N	2026-11-03 02:30:00+05:30	2026-11-03 03:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-10-24 20:30:00+05:30	2026-12-02 13:01:14.15+05:30	\N
dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	35	2c4ea051-0eab-4189-891e-0ce4326326bb	4d11988b-ba42-4c7b-bf84-5c1608e4b547	40617f78-87dd-443f-913d-dbeaf14ef8ea	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-06 20:30:00+05:30	2026-11-06 22:30:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	88700	4435	93135	\N	2026-11-06 20:30:00+05:30	2026-11-06 22:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-03 21:30:00+05:30	2026-12-02 13:01:14.157+05:30	\N
f2553322-10c2-4cff-8a37-7211aa0704d8	36	e1774a18-9527-4061-af9f-3b85bb0f0529	9777f9c8-23f4-4704-ab43-448f68b66477	d865da7c-9b0d-491f-a9be-b81337054190	PAID	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-207736	554170656 RT0001	2026-11-10 03:30:00+05:30	2026-11-10 05:30:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	62740	3137	65877	\N	2026-11-10 03:30:00+05:30	2026-11-10 05:30:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-10-30 20:30:00+05:30	2026-12-02 13:01:14.166+05:30	\N
b4c92e22-8a08-4a4c-af69-1556bae5a15e	37	e1774a18-9527-4061-af9f-3b85bb0f0529	4be877ef-72b4-4edb-a117-772de62348eb	0cef2ff3-eb4e-4e53-9487-71985669b470	PAID	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	\N	515144105 RT0001	2026-11-09 22:30:00+05:30	2026-11-09 23:30:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	5015	251	5266	\N	2026-11-09 22:30:00+05:30	2026-11-09 23:30:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-10-31 20:30:00+05:30	2026-12-02 13:01:14.172+05:30	\N
4fe26398-82bc-4255-bfd9-ae499a32c1a5	38	2c4ea051-0eab-4189-891e-0ce4326326bb	00de9948-6706-40c6-9757-5c78160d6f64	71028410-29de-41d4-b231-8803f625f9ec	CANCELLED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-10 00:30:00+05:30	2026-11-10 02:30:00+05:30	t	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	73800	3690	77490	\N	\N	\N	2026-11-08 23:30:00+05:30	Customer rescheduled with insurer	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-03 21:30:00+05:30	2026-12-02 13:01:14.178+05:30	\N
8ad70402-b028-4137-b69c-cd44b453af18	39	e1774a18-9527-4061-af9f-3b85bb0f0529	df9016b1-7b74-4a4a-a540-42cbbc3e2264	cade1343-c31f-4f9f-aeb6-af704c6be4ee	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-13 01:00:00+05:30	2026-11-13 03:00:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	76800	3840	80640	\N	2026-11-13 01:00:00+05:30	2026-11-13 03:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-08 21:30:00+05:30	2026-12-02 13:01:14.182+05:30	\N
92ccf081-4696-42da-87c2-11285f19ba8a	40	e1774a18-9527-4061-af9f-3b85bb0f0529	fcdc71de-ed25-4dc3-8a0f-3b7e728115a6	56f27723-a04f-4bf3-ab11-31602cf3ef58	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-14 03:30:00+05:30	2026-11-14 05:30:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	124800	6240	131040	\N	2026-11-14 03:30:00+05:30	2026-11-14 05:30:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-08 21:30:00+05:30	2026-12-02 13:01:14.193+05:30	\N
12b6adaa-7397-41e0-b49c-225a6410b8fb	41	2c4ea051-0eab-4189-891e-0ce4326326bb	a240a5ea-6d0f-4d68-ac36-58aab32f8a51	7366ef2f-aa78-4db5-91ef-94381c86b7f7	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-14 22:00:00+05:30	2026-11-14 23:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	5900	295	6195	\N	2026-11-14 22:00:00+05:30	2026-11-14 23:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-09 21:30:00+05:30	2026-12-02 13:01:14.202+05:30	\N
baad50a4-2489-44bd-95ff-c14fbe57324c	42	2c4ea051-0eab-4189-891e-0ce4326326bb	9777f9c8-23f4-4704-ab43-448f68b66477	d865da7c-9b0d-491f-a9be-b81337054190	PAID	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-477230	554170656 RT0001	2026-11-15 02:30:00+05:30	2026-11-15 04:30:00+05:30	t	560149fc-7114-4c5c-80ae-c686b0891c84	\N	79740	3987	83727	\N	2026-11-15 02:30:00+05:30	2026-11-15 04:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-08 21:30:00+05:30	2026-12-02 13:01:14.21+05:30	\N
56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	43	2c4ea051-0eab-4189-891e-0ce4326326bb	a2b6084b-7f96-4d34-9507-5a724d21c281	62c2b75d-59a6-4444-a735-a45d8c8066db	PAID	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	\N	568603417 RT0001	2026-11-16 23:00:00+05:30	2026-11-17 01:00:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	96655	4833	101488	\N	2026-11-16 23:00:00+05:30	2026-11-17 01:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-12 21:30:00+05:30	2026-12-02 13:01:14.215+05:30	\N
ccdf1fb2-d785-4dbf-bd95-ae255f19f38d	44	e1774a18-9527-4061-af9f-3b85bb0f0529	bc128b35-33b5-40e7-aff2-a433c3f676d9	6e4fbcfa-bf8f-4739-964d-d7b0a1167b5d	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-17 21:00:00+05:30	2026-11-17 22:00:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	9900	495	10395	\N	2026-11-17 21:00:00+05:30	2026-11-17 22:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-09 21:30:00+05:30	2026-12-02 13:01:14.221+05:30	\N
91de8e99-37f1-4dad-9c80-689e10bc0eae	45	2c4ea051-0eab-4189-891e-0ce4326326bb	4ca43d02-080c-48db-bf17-0364e0499124	406c772b-ad1b-4757-bd59-686ad6853862	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-20 03:00:00+05:30	2026-11-20 04:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	7900	395	8295	\N	2026-11-20 03:00:00+05:30	2026-11-20 04:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-10 21:30:00+05:30	2026-12-02 13:01:14.229+05:30	\N
e4eccd0b-ae9f-4bea-819a-6a6829c60d91	46	e1774a18-9527-4061-af9f-3b85bb0f0529	4ee85f56-19b8-47e0-8a54-abfa2a8386d8	0b095555-0b26-41f3-a104-9c615556f3df	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-23 23:00:00+05:30	2026-11-24 00:00:00+05:30	t	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	5900	295	6195	\N	2026-11-23 23:00:00+05:30	2026-11-24 00:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-17 21:30:00+05:30	2026-12-02 13:01:14.236+05:30	\N
ceb54f52-9d74-4b56-86df-f271be171456	47	2c4ea051-0eab-4189-891e-0ce4326326bb	473d4517-86b8-4fe5-8235-fad0ba05987b	69fd8e35-fa1d-4628-9c5d-844bb4c65de6	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-24 00:00:00+05:30	2026-11-24 02:00:00+05:30	t	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	89800	4490	94290	\N	2026-11-24 00:00:00+05:30	2026-11-24 02:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-13 21:30:00+05:30	2026-12-02 13:01:14.244+05:30	\N
e2edae23-6168-486d-b86f-8e4cdaa02d9d	48	e1774a18-9527-4061-af9f-3b85bb0f0529	df9016b1-7b74-4a4a-a540-42cbbc3e2264	b4b9006e-8a9d-4616-b294-841486fe1133	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-25 01:00:00+05:30	2026-11-25 03:00:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	122700	6135	128835	\N	2026-11-25 01:00:00+05:30	2026-11-25 03:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-20 21:30:00+05:30	2026-12-02 13:01:14.252+05:30	\N
25446034-bdf6-4173-83e5-98e451b64a7f	50	e1774a18-9527-4061-af9f-3b85bb0f0529	4be877ef-72b4-4edb-a117-772de62348eb	213d065c-5bf2-47f9-94e8-0b78504fd565	PAID	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	\N	515144105 RT0001	2026-11-26 01:00:00+05:30	2026-11-26 03:00:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	106090	5305	111395	\N	2026-11-26 01:00:00+05:30	2026-11-26 03:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-24 21:30:00+05:30	2026-12-02 13:01:14.273+05:30	\N
ef8a7e30-d091-4085-ac60-61272eb1d44e	51	2c4ea051-0eab-4189-891e-0ce4326326bb	74c62ea8-c9d0-49ae-b612-0229d337b476	3d32a5de-da2c-4973-9b1d-cb34b68bbe2c	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-26 02:00:00+05:30	2026-11-26 04:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	148700	7435	156135	\N	2026-11-26 02:00:00+05:30	2026-11-26 04:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-21 21:30:00+05:30	2026-12-02 13:01:14.282+05:30	\N
8ed6facb-a1d6-4883-8260-49fa3a7c6c34	52	e1774a18-9527-4061-af9f-3b85bb0f0529	4be877ef-72b4-4edb-a117-772de62348eb	70a98862-2428-4a0d-951e-f8441b56a19f	PAID	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	\N	515144105 RT0001	2026-11-27 04:00:00+05:30	2026-11-27 06:00:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	81340	4067	85407	\N	2026-11-27 04:00:00+05:30	2026-11-27 06:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-18 21:30:00+05:30	2026-12-02 13:01:14.297+05:30	\N
1794279f-2dba-4027-84ed-3e753a936d0e	54	2c4ea051-0eab-4189-891e-0ce4326326bb	2a6552f3-b970-4601-9fb5-69c6bdfb2fd0	c2bc6ac7-37a0-4862-9931-164ef1c98736	COMPLETED	617a5ded-b055-4994-9a7e-00731b4b271f	PO-598239	955187753 RT0001	2026-11-28 03:30:00+05:30	2026-11-28 05:30:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	87670	4385	92055	\N	2026-11-28 03:30:00+05:30	2026-11-28 05:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-23 21:30:00+05:30	2026-12-02 13:01:14.315+05:30	\N
4dba7a4c-21b7-45df-8156-f466c0f9db2f	55	2c4ea051-0eab-4189-891e-0ce4326326bb	46501b42-ad61-4b94-859d-8560bc67162d	5194f9c1-855b-45fa-9138-c39ce42d0461	QUOTE	617a5ded-b055-4994-9a7e-00731b4b271f	\N	525803213 RT0001	2026-11-27 21:00:00+05:30	2026-11-27 23:00:00+05:30	f	\N	\N	108670	5435	114105	2026-12-28 05:30:00+05:30	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-23 21:30:00+05:30	2026-12-02 13:01:14.321+05:30	\N
69eacfb1-0ef1-4e24-8eed-645cdcc0696f	56	2c4ea051-0eab-4189-891e-0ce4326326bb	00de9948-6706-40c6-9757-5c78160d6f64	71028410-29de-41d4-b231-8803f625f9ec	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-28 23:00:00+05:30	2026-11-29 01:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	85800	4290	90090	\N	2026-11-28 23:00:00+05:30	2026-11-29 01:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-18 21:30:00+05:30	2026-12-02 13:01:14.326+05:30	\N
e62845a0-5327-4aa8-b1cb-91aa65a11dd8	58	e1774a18-9527-4061-af9f-3b85bb0f0529	4be877ef-72b4-4edb-a117-772de62348eb	0cef2ff3-eb4e-4e53-9487-71985669b470	COMPLETED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	\N	515144105 RT0001	2026-12-01 00:00:00+05:30	2026-12-01 02:00:00+05:30	t	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	112740	5637	118377	\N	2026-12-01 00:00:00+05:30	2026-12-01 02:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-26 21:30:00+05:30	2026-12-02 13:01:14.346+05:30	\N
a847dec3-7e0c-49de-80c3-453e1429c004	59	e1774a18-9527-4061-af9f-3b85bb0f0529	01ae4087-bd50-43a9-98e8-dad55f52645b	3a29154f-4cfc-48b8-9601-872ef0d4c701	PAID	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-044935	574020928 RT0001	2026-11-30 20:30:00+05:30	2026-11-30 22:30:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	101155	5058	106213	\N	2026-11-30 20:30:00+05:30	2026-11-30 22:30:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-20 21:30:00+05:30	2026-12-02 13:01:14.351+05:30	\N
54b95399-d201-466c-aae3-2f2584a99f5d	60	2c4ea051-0eab-4189-891e-0ce4326326bb	00de9948-6706-40c6-9757-5c78160d6f64	71028410-29de-41d4-b231-8803f625f9ec	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-30 21:00:00+05:30	2026-11-30 23:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	85800	4290	90090	\N	2026-11-30 21:00:00+05:30	2026-11-30 23:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-21 21:30:00+05:30	2026-12-02 13:01:14.36+05:30	\N
fd1b7b8d-a483-4886-b59c-65352d75779d	61	e1774a18-9527-4061-af9f-3b85bb0f0529	9777f9c8-23f4-4704-ab43-448f68b66477	d39d62c4-2da5-4e24-bce2-e816e80773dd	INVOICED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-863427	554170656 RT0001	2026-11-30 20:30:00+05:30	2026-11-30 22:30:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	93340	4667	98007	\N	2026-11-30 20:30:00+05:30	2026-11-30 22:30:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-29 21:30:00+05:30	2026-12-02 13:01:14.372+05:30	\N
42dce331-6e1a-4e03-89f4-244016474732	62	2c4ea051-0eab-4189-891e-0ce4326326bb	3991d34b-6194-40f9-b9a9-a73785cc3b3c	9c0d40a9-cef2-4dd2-b418-c4ebd926c335	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-01 03:00:00+05:30	2026-12-01 05:00:00+05:30	t	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	76800	3840	80640	\N	2026-12-01 03:00:00+05:30	2026-12-01 05:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-24 21:30:00+05:30	2026-12-02 13:01:14.381+05:30	\N
6c1676bc-d707-42b3-8889-89a00294ee3a	63	e1774a18-9527-4061-af9f-3b85bb0f0529	74c62ea8-c9d0-49ae-b612-0229d337b476	3d32a5de-da2c-4973-9b1d-cb34b68bbe2c	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-01 02:00:00+05:30	2026-12-01 04:00:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	97800	4890	102690	\N	2026-12-01 02:00:00+05:30	2026-12-01 04:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-28 21:30:00+05:30	2026-12-02 13:01:14.393+05:30	\N
8fe13a80-341e-47bd-8c70-525a736c3135	64	e1774a18-9527-4061-af9f-3b85bb0f0529	4ee85f56-19b8-47e0-8a54-abfa2a8386d8	166eee51-5c73-480a-9dc8-801cdcbd8f39	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-11-30 22:30:00+05:30	2026-11-30 23:30:00+05:30	t	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	5900	295	6195	\N	2026-11-30 22:30:00+05:30	2026-11-30 23:30:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-24 21:30:00+05:30	2026-12-02 13:01:14.404+05:30	\N
dc11a5ef-8e00-4c15-a392-a690132670c1	66	e1774a18-9527-4061-af9f-3b85bb0f0529	9777f9c8-23f4-4704-ab43-448f68b66477	404bd76c-4596-4924-871d-b1b0cb8d2b00	PAID	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-284630	554170656 RT0001	2026-12-01 04:00:00+05:30	2026-12-01 06:00:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	112740	5637	118377	\N	2026-12-01 04:00:00+05:30	2026-12-01 06:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-21 21:30:00+05:30	2026-12-02 13:01:14.424+05:30	\N
1aa56061-762d-466d-9265-f13741345e0c	67	2c4ea051-0eab-4189-891e-0ce4326326bb	4ca43d02-080c-48db-bf17-0364e0499124	406c772b-ad1b-4757-bd59-686ad6853862	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-01 23:30:00+05:30	2026-12-02 00:30:00+05:30	t	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	9900	495	10395	\N	2026-12-01 23:30:00+05:30	2026-12-02 00:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-27 21:30:00+05:30	2026-12-02 13:01:14.432+05:30	\N
641e91e8-62b6-4218-96e9-8d14ada5c157	68	e1774a18-9527-4061-af9f-3b85bb0f0529	d9846332-bebe-4226-8532-b68af4f09264	f022fe54-e9da-4b64-8531-f5f9b3241d90	COMPLETED	617a5ded-b055-4994-9a7e-00731b4b271f	PO-933024	010886385 RT0001	2026-12-02 04:00:00+05:30	2026-12-02 06:00:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	114760	5739	120499	\N	2026-12-02 04:00:00+05:30	2026-12-02 06:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-24 21:30:00+05:30	2026-12-02 13:01:14.444+05:30	\N
69c68664-5fe2-4777-9e39-8be5a779b618	69	2c4ea051-0eab-4189-891e-0ce4326326bb	9bc66444-d6dc-44ad-9fda-42a0965a4438	5a3e17f9-a957-4cf3-be76-01f62fedb16e	COMPLETED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-03 00:00:00+05:30	2026-12-03 02:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	112700	5635	118335	\N	2026-12-03 00:00:00+05:30	2026-12-03 02:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-27 21:30:00+05:30	2026-12-02 13:01:14.449+05:30	\N
718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	53	2c4ea051-0eab-4189-891e-0ce4326326bb	37f9c1c2-ec51-4d2f-82ac-4216113f7260	87dcdf5d-5dbf-4f8e-8e23-bacb5362a3c5	INVOICED	617a5ded-b055-4994-9a7e-00731b4b271f	\N	321671936 RT0001	2026-11-27 02:30:00+05:30	2026-11-27 04:30:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	77760	3889	81649	\N	2026-11-27 02:30:00+05:30	2026-11-27 04:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-20 21:30:00+05:30	2026-12-14 15:24:24.441+05:30	\N
58662fdc-372a-4e68-bed6-45596eae630a	57	e1774a18-9527-4061-af9f-3b85bb0f0529	a2b6084b-7f96-4d34-9507-5a724d21c281	0f2fcfdb-000a-4544-a17d-9e2cdc6a6562	INVOICED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	\N	568603417 RT0001	2026-11-28 21:30:00+05:30	2026-11-28 22:30:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	8415	421	8836	\N	2026-11-28 21:30:00+05:30	2026-11-28 22:30:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-21 21:30:00+05:30	2026-12-14 17:08:43.723+05:30	\N
ad823400-61d1-4929-ba47-12d4df5ce747	49	2c4ea051-0eab-4189-891e-0ce4326326bb	37f9c1c2-ec51-4d2f-82ac-4216113f7260	87dcdf5d-5dbf-4f8e-8e23-bacb5362a3c5	INVOICED	617a5ded-b055-4994-9a7e-00731b4b271f	\N	321671936 RT0001	2026-11-26 04:00:00+05:30	2026-11-26 05:00:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	10710	536	11246	\N	2026-11-26 04:00:00+05:30	2026-11-26 05:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-20 21:30:00+05:30	2026-12-14 17:08:43.805+05:30	\N
a89e5544-5dc0-4373-9c5c-ea90f3206fb7	70	2c4ea051-0eab-4189-891e-0ce4326326bb	a2b6084b-7f96-4d34-9507-5a724d21c281	62c2b75d-59a6-4444-a735-a45d8c8066db	COMPLETED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	\N	568603417 RT0001	2026-12-03 01:30:00+05:30	2026-12-03 02:30:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	7565	378	7943	\N	2026-12-03 01:30:00+05:30	2026-12-03 02:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-22 21:30:00+05:30	2026-12-02 13:01:14.453+05:30	\N
1b19baa9-df10-40ed-8fe7-b34432a47269	71	2c4ea051-0eab-4189-891e-0ce4326326bb	5b81d201-be09-49d7-97a9-fdd676ee61bf	dc677b6f-aff6-4d85-ac4e-53d433cea64d	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-03 03:30:00+05:30	2026-12-03 04:30:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	5900	295	6195	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-01 21:30:00+05:30	2026-12-02 13:01:14.458+05:30	\N
9b9fea19-4cad-48b5-98b0-b64d3a94fcc7	72	2c4ea051-0eab-4189-891e-0ce4326326bb	473d4517-86b8-4fe5-8235-fad0ba05987b	69fd8e35-fa1d-4628-9c5d-844bb4c65de6	QUOTE	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-04 03:30:00+05:30	2026-12-04 05:30:00+05:30	t	\N	\N	93700	4685	98385	2027-01-03 05:30:00+05:30	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-29 21:30:00+05:30	2026-12-02 13:01:14.463+05:30	\N
6e7bf6ed-8cf1-46eb-8449-c70eb1837672	73	2c4ea051-0eab-4189-891e-0ce4326326bb	5b81d201-be09-49d7-97a9-fdd676ee61bf	dc677b6f-aff6-4d85-ac4e-53d433cea64d	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-03 21:00:00+05:30	2026-12-03 22:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	5900	295	6195	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-25 21:30:00+05:30	2026-12-02 13:01:14.468+05:30	\N
695dd643-3b5d-46e9-b0a3-d4002071f2c5	74	e1774a18-9527-4061-af9f-3b85bb0f0529	010b877e-f737-45a9-a9b2-1838e1d9b80f	46b22a72-6557-4ae8-8f44-b55e1125d078	SCHEDULED	617a5ded-b055-4994-9a7e-00731b4b271f	\N	930802124 RT0001	2026-12-05 04:00:00+05:30	2026-12-05 05:00:00+05:30	t	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	5310	266	5576	\N	\N	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-28 21:30:00+05:30	2026-12-02 13:01:14.471+05:30	\N
ba3836a7-7e72-4c7b-843b-ea8af5f88260	75	2c4ea051-0eab-4189-891e-0ce4326326bb	00de9948-6706-40c6-9757-5c78160d6f64	71028410-29de-41d4-b231-8803f625f9ec	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-04 23:30:00+05:30	2026-12-05 00:30:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	51700	2585	54285	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-01 21:30:00+05:30	2026-12-02 13:01:14.474+05:30	\N
415fcfdb-0b8f-46ed-b430-f65e3aab6096	76	2c4ea051-0eab-4189-891e-0ce4326326bb	00de9948-6706-40c6-9757-5c78160d6f64	71028410-29de-41d4-b231-8803f625f9ec	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-05 01:00:00+05:30	2026-12-05 03:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	73800	3690	77490	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-03 21:30:00+05:30	2026-12-02 13:01:14.477+05:30	\N
0684e79f-0b92-4866-8967-6890af22ad0c	77	2c4ea051-0eab-4189-891e-0ce4326326bb	a240a5ea-6d0f-4d68-ac36-58aab32f8a51	7366ef2f-aa78-4db5-91ef-94381c86b7f7	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-06 01:00:00+05:30	2026-12-06 03:00:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	68800	3440	72240	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-02 21:30:00+05:30	2026-12-02 13:01:14.48+05:30	\N
20ca201f-35ef-4440-9563-9bc296ca06ea	78	2c4ea051-0eab-4189-891e-0ce4326326bb	4ca43d02-080c-48db-bf17-0364e0499124	406c772b-ad1b-4757-bd59-686ad6853862	QUOTE	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	\N	\N	t	\N	\N	85800	4290	90090	2027-01-05 05:30:00+05:30	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-28 21:30:00+05:30	2026-12-02 13:01:14.484+05:30	\N
20273d4b-da50-41b8-a048-e07038ecddaa	79	2c4ea051-0eab-4189-891e-0ce4326326bb	5b81d201-be09-49d7-97a9-fdd676ee61bf	dc677b6f-aff6-4d85-ac4e-53d433cea64d	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-08 00:30:00+05:30	2026-12-08 02:30:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	111700	5585	117285	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-03 21:30:00+05:30	2026-12-02 13:01:14.487+05:30	\N
6cb70a7e-cb11-446a-8993-96065a149b2f	80	e1774a18-9527-4061-af9f-3b85bb0f0529	8a3fc0e7-50de-4495-a255-bfae92bf81be	fa39b0d2-9fcc-41b9-96e0-a37d6314afff	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-08 04:00:00+05:30	2026-12-08 05:00:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	7900	395	8295	\N	\N	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-06 21:30:00+05:30	2026-12-02 13:01:14.49+05:30	\N
44ee4abf-0435-4efa-a021-7be329fad059	81	2c4ea051-0eab-4189-891e-0ce4326326bb	9bc66444-d6dc-44ad-9fda-42a0965a4438	5a3e17f9-a957-4cf3-be76-01f62fedb16e	QUOTE	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-09 03:30:00+05:30	2026-12-09 04:30:00+05:30	f	\N	\N	7900	395	8295	2027-01-08 05:30:00+05:30	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-28 21:30:00+05:30	2026-12-02 13:01:14.495+05:30	\N
8714bf55-fbaa-47f4-9737-cefb460f6771	82	2c4ea051-0eab-4189-891e-0ce4326326bb	df9016b1-7b74-4a4a-a540-42cbbc3e2264	cade1343-c31f-4f9f-aeb6-af704c6be4ee	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-09 04:00:00+05:30	2026-12-09 06:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	85800	4290	90090	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-02 21:30:00+05:30	2026-12-02 13:01:14.498+05:30	\N
f7d44722-f10f-4ac3-8efd-28a38e7a75e8	83	e1774a18-9527-4061-af9f-3b85bb0f0529	74c62ea8-c9d0-49ae-b612-0229d337b476	3d32a5de-da2c-4973-9b1d-cb34b68bbe2c	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-09 02:30:00+05:30	2026-12-09 03:30:00+05:30	t	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	5900	295	6195	\N	\N	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-06 21:30:00+05:30	2026-12-02 13:01:14.501+05:30	\N
17bb1716-953b-4c56-8b04-6f89ca82be92	84	2c4ea051-0eab-4189-891e-0ce4326326bb	5b81d201-be09-49d7-97a9-fdd676ee61bf	dc677b6f-aff6-4d85-ac4e-53d433cea64d	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-09 00:30:00+05:30	2026-12-09 01:30:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	9900	495	10395	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-07 21:30:00+05:30	2026-12-02 13:01:14.503+05:30	\N
35f7e12b-3b18-424a-9394-0db772768e33	85	2c4ea051-0eab-4189-891e-0ce4326326bb	3bf68700-c3ea-43fb-8225-e264888d7d36	57990031-deb4-44d1-a9f5-dbdf56bd2dea	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-08 23:00:00+05:30	2026-12-09 00:00:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	9900	495	10395	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-02 21:30:00+05:30	2026-12-02 13:01:14.507+05:30	\N
f89fb1e2-f88f-4ee9-92b7-b9c2f8a64065	86	2c4ea051-0eab-4189-891e-0ce4326326bb	5bc7b2de-60db-400e-af5f-0d03848a47b6	d102e98e-327c-4714-96f3-85c7d91cd7d4	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-10 03:00:00+05:30	2026-12-10 05:00:00+05:30	t	560149fc-7114-4c5c-80ae-c686b0891c84	\N	85800	4290	90090	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-03 21:30:00+05:30	2026-12-02 13:01:14.51+05:30	\N
6560c25c-d5b6-4be9-a64f-eace4f944e1f	87	2c4ea051-0eab-4189-891e-0ce4326326bb	95b542d3-d2bf-40a2-8e19-8de29fe63546	22a4399b-b6d4-44da-8890-b6a05ff0c4b5	QUOTE	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-718672	856817749 RT0001	\N	\N	f	\N	\N	110255	5513	115768	2027-01-10 05:30:00+05:30	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-07 21:30:00+05:30	2026-12-02 13:01:14.513+05:30	\N
8d79d566-0ea8-4004-a84f-b78c5530b524	88	e1774a18-9527-4061-af9f-3b85bb0f0529	010b877e-f737-45a9-a9b2-1838e1d9b80f	46b22a72-6557-4ae8-8f44-b55e1125d078	SCHEDULED	617a5ded-b055-4994-9a7e-00731b4b271f	\N	930802124 RT0001	2026-12-10 22:00:00+05:30	2026-12-10 23:00:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	48420	2422	50842	\N	\N	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-11-30 21:30:00+05:30	2026-12-02 13:01:14.517+05:30	\N
8993b071-ccf5-49b9-aed5-38529bd49b41	89	2c4ea051-0eab-4189-891e-0ce4326326bb	9bc66444-d6dc-44ad-9fda-42a0965a4438	5a3e17f9-a957-4cf3-be76-01f62fedb16e	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-12 03:00:00+05:30	2026-12-12 05:00:00+05:30	t	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	121700	6085	127785	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-08 21:30:00+05:30	2026-12-02 13:01:14.52+05:30	\N
a55b6a38-5a38-4d42-af92-be41267406c7	90	e1774a18-9527-4061-af9f-3b85bb0f0529	bc128b35-33b5-40e7-aff2-a433c3f676d9	6e4fbcfa-bf8f-4739-964d-d7b0a1167b5d	QUOTE	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-12 04:00:00+05:30	2026-12-12 06:00:00+05:30	t	\N	\N	93700	4685	98385	2027-01-11 05:30:00+05:30	\N	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-08 21:30:00+05:30	2026-12-02 13:01:14.523+05:30	\N
4f23f717-39ec-458f-b72c-629662db32e5	92	e1774a18-9527-4061-af9f-3b85bb0f0529	fcdc71de-ed25-4dc3-8a0f-3b7e728115a6	56f27723-a04f-4bf3-ab11-31602cf3ef58	QUOTE	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	\N	\N	f	\N	\N	5900	295	6195	2027-01-12 05:30:00+05:30	\N	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-09 21:30:00+05:30	2026-12-02 13:01:14.531+05:30	\N
2438e5b5-4c52-406a-bd29-1aede485d28c	93	e1774a18-9527-4061-af9f-3b85bb0f0529	d9846332-bebe-4226-8532-b68af4f09264	f022fe54-e9da-4b64-8531-f5f9b3241d90	SCHEDULED	617a5ded-b055-4994-9a7e-00731b4b271f	PO-883263	010886385 RT0001	2026-12-14 21:00:00+05:30	2026-12-14 23:00:00+05:30	t	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	80310	4016	84326	\N	\N	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-05 21:30:00+05:30	2026-12-02 13:01:14.534+05:30	\N
76689bf0-7c7f-43b6-b9f0-a0a46838b877	94	e1774a18-9527-4061-af9f-3b85bb0f0529	01ae4087-bd50-43a9-98e8-dad55f52645b	4ddeb4d0-3043-43d6-a08d-65469ad96598	SCHEDULED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-696107	574020928 RT0001	2026-12-14 22:00:00+05:30	2026-12-15 00:00:00+05:30	f	90fb1064-4fbb-4643-aaa1-0cac63b33b64	\N	93255	4663	97918	\N	\N	\N	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-09 21:30:00+05:30	2026-12-02 13:01:14.537+05:30	\N
8e59e46e-0941-413f-a1b1-d3baf7f92d75	97	2c4ea051-0eab-4189-891e-0ce4326326bb	a240a5ea-6d0f-4d68-ac36-58aab32f8a51	7366ef2f-aa78-4db5-91ef-94381c86b7f7	QUOTE	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-15 03:30:00+05:30	2026-12-15 05:30:00+05:30	t	\N	\N	149700	7485	157185	2027-01-14 05:30:00+05:30	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-04 21:30:00+05:30	2026-12-02 13:01:14.549+05:30	\N
0cb27d54-2d9d-4368-b737-1903d9d0cffe	98	2c4ea051-0eab-4189-891e-0ce4326326bb	cc2cd27f-9187-45a7-bfd3-ad1bef5283ba	012d5861-f596-4f33-a67a-457e8d568dc8	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-15 21:00:00+05:30	2026-12-15 22:00:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	5900	295	6195	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-12 21:30:00+05:30	2026-12-02 13:01:14.552+05:30	\N
a65a38bc-ae47-4317-bc4a-5d6b4ab9fa8a	99	2c4ea051-0eab-4189-891e-0ce4326326bb	cc2cd27f-9187-45a7-bfd3-ad1bef5283ba	5aabad2b-ff22-4c05-95e6-dc2364f0c43b	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-15 21:00:00+05:30	2026-12-15 22:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	8900	445	9345	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-07 21:30:00+05:30	2026-12-02 13:01:14.556+05:30	\N
861bef3f-6c54-4cec-9e4a-8e562964ba37	100	2c4ea051-0eab-4189-891e-0ce4326326bb	00de9948-6706-40c6-9757-5c78160d6f64	71028410-29de-41d4-b231-8803f625f9ec	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-16 02:30:00+05:30	2026-12-16 04:30:00+05:30	f	560149fc-7114-4c5c-80ae-c686b0891c84	\N	84800	4240	89040	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-12 21:30:00+05:30	2026-12-02 13:01:14.56+05:30	\N
7ae0dfa2-b699-4151-8123-7402a022ebb2	91	2c4ea051-0eab-4189-891e-0ce4326326bb	4d11988b-ba42-4c7b-bf84-5c1608e4b547	40617f78-87dd-443f-913d-dbeaf14ef8ea	SCHEDULED	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-11 22:00:00+05:30	2026-12-12 00:00:00+05:30	t	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	136800	6840	143640	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-06 21:30:00+05:30	2026-12-08 12:56:57.261+05:30	\N
27b47456-a1ee-4d85-9bfa-ed6e0b880fcf	95	2c4ea051-0eab-4189-891e-0ce4326326bb	37f9c1c2-ec51-4d2f-82ac-4216113f7260	87dcdf5d-5dbf-4f8e-8e23-bacb5362a3c5	SCHEDULED	617a5ded-b055-4994-9a7e-00731b4b271f	\N	321671936 RT0001	2026-12-14 21:30:00+05:30	2026-12-14 23:00:00+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	64760	3239	67999	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-10 21:30:00+05:30	2026-12-11 15:08:45.312+05:30	\N
762cb52e-3a05-41c1-8d46-9dbab7b3d689	101	2c4ea051-0eab-4189-891e-0ce4326326bb	95b542d3-d2bf-40a2-8e19-8de29fe63546	\N	QUOTE	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-E2E-1	856817749 RT0001	\N	\N	f	\N	\N	79800	3990	83790	\N	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-09 15:49:26.866+05:30	2026-12-09 15:49:26.866+05:30	\N
f8b7fb38-d02e-4597-a30f-6b9b84b0ed7e	102	2c4ea051-0eab-4189-891e-0ce4326326bb	95b542d3-d2bf-40a2-8e19-8de29fe63546	\N	COMPLETED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-E2E-1	856817749 RT0001	\N	\N	f	\N	\N	66130	3307	69437	\N	2026-12-09 15:49:51.32+05:30	2026-12-09 15:49:51.687+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-09 15:49:50.906+05:30	2026-12-09 15:49:51.688+05:30	\N
fc5f65fa-7ea6-4355-aa58-3e0f2ff49476	103	2c4ea051-0eab-4189-891e-0ce4326326bb	95b542d3-d2bf-40a2-8e19-8de29fe63546	\N	COMPLETED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-E2E-1	856817749 RT0001	\N	\N	f	\N	\N	66130	3307	69437	\N	2026-12-09 15:50:00.686+05:30	2026-12-09 15:50:00.899+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-09 15:50:00.205+05:30	2026-12-09 15:50:00.9+05:30	\N
f12b0197-5016-4d85-9f89-14ad134fa3b9	96	2c4ea051-0eab-4189-891e-0ce4326326bb	d9846332-bebe-4226-8532-b68af4f09264	c4455540-939b-45ac-aa40-1229d039f0d3	QUOTE	617a5ded-b055-4994-9a7e-00731b4b271f	PO-266828	010886385 RT0001	2026-12-14 21:30:00+05:30	2026-12-14 23:00:00+05:30	f	\N	\N	132670	6635	139305	2027-01-14 05:30:00+05:30	\N	\N	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-04 21:30:00+05:30	2026-12-09 15:50:12.073+05:30	\N
5f4094fe-b436-40dd-917b-3edee1055393	104	2c4ea051-0eab-4189-891e-0ce4326326bb	95b542d3-d2bf-40a2-8e19-8de29fe63546	\N	COMPLETED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-E2E-1	856817749 RT0001	\N	\N	f	\N	\N	66130	3307	69437	\N	2026-12-09 15:50:30.202+05:30	2026-12-09 15:50:30.528+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-09 15:50:29.707+05:30	2026-12-09 15:50:30.529+05:30	\N
6f77598e-cbae-479a-9b9c-f678cfe4f8b3	105	2c4ea051-0eab-4189-891e-0ce4326326bb	95b542d3-d2bf-40a2-8e19-8de29fe63546	\N	COMPLETED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-E2E-1	856817749 RT0001	\N	\N	f	\N	\N	66130	3307	69437	\N	2026-12-09 15:51:24.631+05:30	2026-12-09 15:51:24.85+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-09 15:51:22.179+05:30	2026-12-09 15:51:24.851+05:30	\N
2da3c253-4a58-4201-8ec1-ee698abb8fcc	106	2c4ea051-0eab-4189-891e-0ce4326326bb	95b542d3-d2bf-40a2-8e19-8de29fe63546	\N	COMPLETED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-TODAY-1796898090526	856817749 RT0001	2026-12-10 15:56:30.526+05:30	2026-12-10 16:56:30.526+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	5900	295	6195	\N	2026-12-10 15:51:34.973+05:30	2026-12-10 15:51:35.097+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-10 15:51:30.567+05:30	2026-12-10 15:51:35.098+05:30	\N
aed23fd1-03fb-4a4f-b655-1def72e67a7a	107	2c4ea051-0eab-4189-891e-0ce4326326bb	95b542d3-d2bf-40a2-8e19-8de29fe63546	\N	COMPLETED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-TODAY-1796898103469	856817749 RT0001	2026-12-10 15:56:43.469+05:30	2026-12-10 16:56:43.469+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	5900	295	6195	\N	2026-12-10 15:51:46.451+05:30	2026-12-10 15:51:46.619+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-10 15:51:43.484+05:30	2026-12-14 15:22:16.488+05:30	\N
a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	65	2c4ea051-0eab-4189-891e-0ce4326326bb	37f9c1c2-ec51-4d2f-82ac-4216113f7260	6dcb05b3-33ba-4bf7-ba67-a43ac5523c16	INVOICED	617a5ded-b055-4994-9a7e-00731b4b271f	\N	321671936 RT0001	2026-11-30 20:30:00+05:30	2026-11-30 22:30:00+05:30	t	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	69760	3489	73249	\N	2026-11-30 20:30:00+05:30	2026-11-30 22:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-11-24 21:30:00+05:30	2026-12-14 17:08:43.634+05:30	\N
5db78731-6330-40fa-9eaf-af24f8b865dd	109	2c4ea051-0eab-4189-891e-0ce4326326bb	95b542d3-d2bf-40a2-8e19-8de29fe63546	\N	COMPLETED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-TODAY-1797417553223	856817749 RT0001	2026-12-16 16:14:13.223+05:30	2026-12-16 17:14:13.223+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	5900	295	6195	\N	2026-12-16 16:09:24.564+05:30	2026-12-16 16:09:25.42+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-16 16:09:13.437+05:30	2026-12-16 16:09:25.421+05:30	\N
80ecbf83-bef2-4d38-a472-a0c6d90c43c0	108	2c4ea051-0eab-4189-891e-0ce4326326bb	95b542d3-d2bf-40a2-8e19-8de29fe63546	\N	COMPLETED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-TODAY-1797417553248	856817749 RT0001	2026-12-16 16:14:13.248+05:30	2026-12-16 17:14:13.248+05:30	f	39249bb2-6a22-4773-ae57-0d93bf2c4e8a	\N	5900	295	6195	\N	2026-12-16 16:09:24.563+05:30	2026-12-16 16:09:25.421+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-16 16:09:13.356+05:30	2026-12-16 16:09:25.422+05:30	\N
0ec7143f-6f56-47a2-82c1-5b5b5279848d	111	2c4ea051-0eab-4189-891e-0ce4326326bb	95b542d3-d2bf-40a2-8e19-8de29fe63546	\N	COMPLETED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-E2E-1	856817749 RT0001	\N	\N	f	\N	\N	66130	3307	69437	\N	2026-12-16 16:09:30.815+05:30	2026-12-16 16:09:31.165+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-16 16:09:28.312+05:30	2026-12-16 16:09:31.166+05:30	\N
e9a3438f-fbea-42ed-8c2b-6dc90379aa95	110	2c4ea051-0eab-4189-891e-0ce4326326bb	95b542d3-d2bf-40a2-8e19-8de29fe63546	\N	COMPLETED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	PO-E2E-1	856817749 RT0001	\N	\N	f	\N	\N	66130	3307	69437	\N	2026-12-16 16:09:31.313+05:30	2026-12-16 16:09:32.059+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	2026-12-16 16:09:28.179+05:30	2026-12-16 16:09:32.061+05:30	\N
96c2a377-af03-4cfc-b426-2829bc508a5b	112	2c4ea051-0eab-4189-891e-0ce4326326bb	17fdd329-8b54-42fd-8e62-2779421113f1	2771de1d-2da4-4b0c-8dba-0cb54aa2cd7c	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-14 21:30:00+05:30	2026-12-14 23:00:00+05:30	f	\N	\N	7900	395	8295	\N	2026-12-18 12:47:25.865+05:30	2026-12-18 12:47:25.889+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-18 12:47:25.78+05:30	2026-12-18 12:47:26.018+05:30	\N
29f92bbf-fd8f-45bf-9b60-671d4190d48e	113	2c4ea051-0eab-4189-891e-0ce4326326bb	3bf68700-c3ea-43fb-8225-e264888d7d36	5455e41e-ad1a-49b0-a678-55d6cefff73d	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-15 01:30:00+05:30	2026-12-15 03:00:00+05:30	f	\N	\N	76800	3840	80640	\N	2026-12-18 12:47:26.095+05:30	2026-12-18 12:47:26.116+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-18 12:47:26.059+05:30	2026-12-18 12:47:26.199+05:30	\N
6457487b-ce3b-404f-b467-4b11286cdf3f	114	2c4ea051-0eab-4189-891e-0ce4326326bb	95b542d3-d2bf-40a2-8e19-8de29fe63546	22a4399b-b6d4-44da-8890-b6a05ff0c4b5	INVOICED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	AVM-4471	856817749 RT0001	2026-12-15 22:30:00+05:30	2026-12-16 00:00:00+05:30	f	\N	\N	83065	4153	87218	\N	2026-12-18 12:47:26.252+05:30	2026-12-18 12:47:26.27+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-18 12:47:26.23+05:30	2026-12-18 12:47:26.306+05:30	\N
8a0089fa-bce4-4587-81a2-f5613dd32330	115	2c4ea051-0eab-4189-891e-0ce4326326bb	3991d34b-6194-40f9-b9a9-a73785cc3b3c	9c0d40a9-cef2-4dd2-b418-c4ebd926c335	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-16 23:30:00+05:30	2026-12-17 01:00:00+05:30	f	\N	\N	8900	445	9345	\N	2026-12-18 12:47:26.358+05:30	2026-12-18 12:47:26.375+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-18 12:47:26.338+05:30	2026-12-18 12:47:26.429+05:30	\N
6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	116	2c4ea051-0eab-4189-891e-0ce4326326bb	01ae4087-bd50-43a9-98e8-dad55f52645b	3a29154f-4cfc-48b8-9601-872ef0d4c701	INVOICED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	NGM-1208	574020928 RT0001	2026-12-17 22:00:00+05:30	2026-12-17 23:30:00+05:30	f	\N	\N	42615	2131	44746	\N	2026-12-18 12:47:26.476+05:30	2026-12-18 12:47:26.494+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-18 12:47:26.458+05:30	2026-12-18 12:47:26.525+05:30	\N
7c53f8ba-07a4-494e-898f-f43c00e02ad9	117	e1774a18-9527-4061-af9f-3b85bb0f0529	bc128b35-33b5-40e7-aff2-a433c3f676d9	6e4fbcfa-bf8f-4739-964d-d7b0a1167b5d	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-14 23:00:00+05:30	2026-12-15 00:30:00+05:30	f	\N	\N	67300	3365	70665	\N	2026-12-18 12:47:26.577+05:30	2026-12-18 12:47:26.594+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-18 12:47:26.557+05:30	2026-12-18 12:47:26.651+05:30	\N
4bf19422-e396-49fc-9298-55e9fe1c40c8	118	e1774a18-9527-4061-af9f-3b85bb0f0529	46501b42-ad61-4b94-859d-8560bc67162d	8a03c898-7ca1-481e-9d87-0c9c61054b6f	INVOICED	617a5ded-b055-4994-9a7e-00731b4b271f	BR-889	525803213 RT0001	2026-12-16 02:30:00+05:30	2026-12-16 04:00:00+05:30	f	\N	\N	80310	4016	84326	\N	2026-12-18 12:47:26.705+05:30	2026-12-18 12:47:26.724+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-18 12:47:26.681+05:30	2026-12-18 12:47:26.755+05:30	\N
2cac6eaa-d694-474b-9296-3f95454871e2	119	e1774a18-9527-4061-af9f-3b85bb0f0529	a240a5ea-6d0f-4d68-ac36-58aab32f8a51	7366ef2f-aa78-4db5-91ef-94381c86b7f7	PAID	628064ca-ebf7-4201-86c0-8d9da309fd90	\N	\N	2026-12-17 03:30:00+05:30	2026-12-17 05:00:00+05:30	f	\N	\N	5900	295	6195	\N	2026-12-18 12:47:26.805+05:30	2026-12-18 12:47:26.822+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-18 12:47:26.786+05:30	2026-12-18 12:47:26.873+05:30	\N
357f71f5-6708-4f75-a28b-b1e871e887d9	120	e1774a18-9527-4061-af9f-3b85bb0f0529	9777f9c8-23f4-4704-ab43-448f68b66477	d865da7c-9b0d-491f-a9be-b81337054190	INVOICED	84f3a70e-fba4-4534-b071-61aa1dcb2cf6	RTC-5520	554170656 RT0001	2026-12-17 21:00:00+05:30	2026-12-17 22:30:00+05:30	f	\N	\N	55165	2758	57923	\N	2026-12-18 12:47:26.924+05:30	2026-12-18 12:47:26.942+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	2026-12-18 12:47:26.903+05:30	2026-12-18 12:47:26.969+05:30	\N
\.


--
-- Data for Name: locations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.locations (id, code, name, timezone, phone, email, address_line1, address_line2, city, province, postal_code, default_tax_rate_id, is_active, created_at, updated_at, deleted_at, closes_at, open_days, opens_at) FROM stdin;
2c4ea051-0eab-4189-891e-0ce4326326bb	NIS	Nisku	America/Edmonton	780-555-0142	\N	1001 Example Ave	\N	Nisku	AB	T9E 0A1	10389445-eab2-4f50-b768-1304bafe9c53	t	2026-12-02 13:01:13.232+05:30	2026-12-02 13:01:13.232+05:30	\N	17:00	{0,1,2,3,4,5,6}	08:30
e1774a18-9527-4061-af9f-3b85bb0f0529	LED	Leduc	America/Edmonton	780-555-0177	\N	2002 Sample St	\N	Leduc	AB	T9E 0B2	10389445-eab2-4f50-b768-1304bafe9c53	t	2026-12-02 13:01:13.246+05:30	2026-12-02 13:01:13.246+05:30	\N	17:00	{0,1,2,3,4,5,6}	08:30
\.


--
-- Data for Name: number_sequences; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.number_sequences (key, next_value) FROM stdin;
stock_count	13
stock_transfer	5
job	121
invoice	71
\.


--
-- Data for Name: payment_allocations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payment_allocations (id, payment_id, invoice_id, amount_cents, created_at) FROM stdin;
0620522c-cbbe-4fc9-acd1-5cbca8a07a14	1b256066-528d-4654-91e4-e204d4ff76e7	5b1d0130-75a0-4fa0-a0c3-5ea090928ae8	103635	2026-12-02 13:01:13.902+05:30
9c050ed8-d90c-4b09-97f5-ae6582439a60	e2b99c45-01af-4ab9-81c1-138d9ad1ae32	a3cf98fd-5d22-4747-b45a-018bb6015dd9	54285	2026-12-02 13:01:13.919+05:30
8ddf3823-bfe6-4404-af9a-2b33c6e9f1eb	016623d1-d601-4920-ba87-ac5754981df3	bb470ce1-7ba0-4051-a3cb-6fd834f479b1	6195	2026-12-02 13:01:13.929+05:30
84a714d7-a67a-42f3-b662-feb07b2c1b58	59bb0bcd-fbfc-4dea-aa01-0638b9bf79d8	c8112552-215b-4ae7-85f9-0635836666b8	124740	2026-12-02 13:01:13.939+05:30
5cfc119b-c26c-4427-b36c-5afcebea6e86	1a9a3af2-23b0-4dc7-8461-ccafc12207cb	e2f40e89-ded7-4930-9b0a-e089b1b81194	110985	2026-12-02 13:01:13.953+05:30
a261b69e-9ff1-4a30-907a-06cb1795fca2	31dd3ba3-efe4-4dc2-b0de-d32a94711d8f	2fcd1428-d28d-454f-b583-9b633cb1972d	77490	2026-12-02 13:01:13.963+05:30
d702c703-0ea3-42ae-a446-0491a3e2f1fc	f5b77a35-733b-4fe0-9712-859b2cb2d960	f2eb1f53-335f-4990-91b5-fa3a3acaf873	72240	2026-12-02 13:01:13.972+05:30
ea244e89-7902-4ff7-bc00-b7010432bef5	a4b15fc5-8f8a-498d-ac23-e4b6f65f3735	f91a157e-32e2-424f-a2e2-10c24b7f7893	54285	2026-12-02 13:01:13.983+05:30
84d595da-6fe5-445e-9c53-b8760da30f04	c23be2fa-ff8f-47b5-81f0-826aa1d3b996	dc992e15-7df8-43b4-8c6a-db9dd9b5ed34	85890	2026-12-02 13:01:13.997+05:30
27dc96f7-b4c6-42c7-8afc-29de6802e610	785f637d-373f-4454-9d97-e0cd42aa0d6e	6dbdbd01-7941-4e72-a99a-79c1b5935f35	109935	2026-12-02 13:01:14.005+05:30
09b82a83-33f1-4b45-b624-f3fff9eb4d00	3a052218-3576-4bb0-acd1-fa41d27f2142	c4c22c9d-a2bc-494c-b77b-4c1e55f00c5b	12495	2026-12-02 13:01:14.014+05:30
1d0106e1-90a7-4fe2-a26b-09afcfeb0090	27cc35a9-479e-4dea-b6d0-e6b1609a6245	d589fe00-a43b-4ac9-acef-4f69a65b612c	106785	2026-12-02 13:01:14.023+05:30
74d3d9fa-bf1e-4353-a896-383f5b4d759d	4e494a0d-b5e0-4dd3-86b3-e3d81ac69386	fb0542c4-3e1b-4d97-8c32-deb88b23f211	89040	2026-12-02 13:01:14.037+05:30
080d0c3f-9220-4bf2-855d-7f56a2ce02a1	14bdae9e-430a-4ebb-aa92-b6c3e7bae91a	52b5a2eb-a139-45d7-89e4-f9d02a6e03ce	54285	2026-12-02 13:01:14.046+05:30
052ec7bc-ba02-41e7-aa8e-724f423a7564	ddc07b47-d38b-4bfa-95b5-dc21be3a91ee	e3f68caa-63f1-44b7-bb34-46a48db681d0	9345	2026-12-02 13:01:14.053+05:30
2f29491a-2348-4c0b-a0d7-977762169e3b	ded335bc-014d-4bd3-b0f6-8369940efb11	70a3e6a3-7295-4cce-8935-2d767d81e6a6	110985	2026-12-02 13:01:14.066+05:30
f665659d-7a79-45db-a5b8-ffcbcbd9b36c	c29faf95-115b-4c53-aa0b-446d307df584	5b951f21-4d22-4746-8a38-56efc11e2aa3	80640	2026-12-02 13:01:14.081+05:30
4d9eb70a-3ae3-446d-901d-e35dfd327c70	d1675b9b-2af4-4628-aaa1-301f8a3d189d	8a8eb9ef-6d4a-44e3-8640-9df6a080e2d4	6195	2026-12-02 13:01:14.088+05:30
fe0b5af1-70ac-45e2-8db0-d2ef28ff044f	324084c7-49e4-446c-8817-b9e52625db3e	4b919dfd-5e3c-4359-98f4-f6792c1d8a4f	124740	2026-12-02 13:01:14.107+05:30
f8a8830e-6980-40e8-953b-58937deef6b1	f3b5fb80-8b5a-4c57-a451-09a11831aeb8	24d5bf66-8df3-460c-b999-481e7d9bd9ec	139440	2026-12-02 13:01:14.116+05:30
6a907f22-11e2-4563-ba12-f0d25cae25d8	05848902-9c90-46d3-afe4-a4a0a35ef269	8651d5fe-12b8-44ec-be5a-766e4eb0f63c	170835	2026-12-02 13:01:14.13+05:30
f0474ba7-4f84-4338-a269-13758510ad3f	aa5c2cf4-788b-40bb-a1ef-06796dfe6c05	c2258b69-b545-40ff-b4d8-fe370af50819	151935	2026-12-02 13:01:14.138+05:30
932239a2-3011-4a7f-9a73-d1a1d78faef5	9f4cb960-41f0-46e4-ad3f-eef40094aa55	584deeaf-07e7-44e6-b2ba-7a48de4716bb	85890	2026-12-02 13:01:14.147+05:30
a054ba2e-c879-4760-b54a-faa1a0a4567f	f875ba00-e8bc-4adb-9d0d-0085e9a78e35	5d1183f5-3156-495d-9081-481e4a8e6fb8	6195	2026-12-02 13:01:14.154+05:30
e95e90a6-a601-4e2d-b98c-19d2814c0fdc	fee32da3-5f65-41d1-97c9-f4f2cbcea700	54834892-d88a-4825-abb6-b7ba47853db2	93135	2026-12-02 13:01:14.163+05:30
2d528972-8daa-4c61-8303-702d4dd7b411	3ddd66df-ba12-4464-96e6-20109110d398	3f6e5f6c-7dcf-40f5-b4ad-08bdc0b39be1	80640	2026-12-02 13:01:14.189+05:30
2abe54ed-c173-4cad-9bfc-2ea239bb3099	48d2648e-b755-4971-b5c5-2e658d06cc4f	4b778754-6d73-4ace-b1e1-31fdde817f28	131040	2026-12-02 13:01:14.199+05:30
1ffdbcf6-e93c-4103-b87d-f32aa18b0444	15d09fe8-6bf5-41d7-b45a-2f398c014aa7	0adcae99-6822-49a8-8960-1b0280f12b68	6195	2026-12-02 13:01:14.206+05:30
645a61eb-601f-4058-ac4b-28f05915bdb8	d43e4e5e-0cf6-4e1b-9bb2-537895d74639	aa644f85-a5f2-4981-b526-aa4ef775e0e5	10395	2026-12-02 13:01:14.226+05:30
bb588a82-ec62-4dab-8cf9-b98464f93e1b	41c29c09-9cf7-466f-97fd-2b4e7a68accc	d9c763e9-10f1-4293-a78c-4b6f44fcac55	8295	2026-12-02 13:01:14.233+05:30
76417e6a-4b12-42ba-84ec-fa338442ee3c	e774af90-3045-4d16-86a9-5f93c39f7c13	b10974f1-563f-4675-bceb-93fee6278e37	6195	2026-12-02 13:01:14.241+05:30
d58d69f9-5d69-4b51-880c-d246c4e2fe69	0365029a-a161-4d70-a230-852161b8669e	5d244164-1067-431b-ac30-fc5607cb202e	94290	2026-12-02 13:01:14.249+05:30
6103f6aa-314c-45f9-883c-ef69ec040c24	421141f7-c5fa-4249-8df4-ad0db657ab18	00a30408-407f-4b4f-bc7e-e7d9dee915ea	128835	2026-12-02 13:01:14.26+05:30
bb5e3a53-8dc8-4dc9-b93b-df1b99d9e824	694be640-d5ad-4065-b001-bcd8739f58cc	347c524c-ac6d-4f65-9467-36fd73205a57	156135	2026-12-02 13:01:14.29+05:30
fbe7b022-d94a-4a35-b8d7-c280d1dcfd53	e416eb5f-d02d-401a-b1d6-563d5f33d37f	d80484aa-8569-4df7-9483-ea030dac2b5b	90090	2026-12-02 13:01:14.333+05:30
26036730-aa2d-44bc-8c11-64a439dd093d	633e19d2-8ad1-42a8-8f44-479021c1c5a2	24457867-d0c2-43f2-a69e-46c4dfd75af1	90090	2026-12-02 13:01:14.367+05:30
801d596b-113a-471d-a5c2-3bc08ac1f7d9	1ca7fe8a-4597-4ca2-a429-cc59a94935e3	684ee3fd-e6d4-4cf9-8a47-ebb763d28689	80640	2026-12-02 13:01:14.388+05:30
1afddeaf-7245-46d3-bea2-36f1e7c6dafe	1e6f2eae-904a-45a8-9dd2-e9d797bb9abe	f6601033-9d15-4fa7-9b72-10c32c87e315	102690	2026-12-02 13:01:14.4+05:30
c29e0ef8-0fb9-49f5-9d13-753f30e7c2db	d44c419f-9f8f-4615-9ed4-afda1ea4012f	823476df-1a19-4893-a222-8249846539f3	6195	2026-12-02 13:01:14.411+05:30
2ef73a4a-b776-4949-8713-f8b34cd40b48	db761c04-3687-4762-9c36-27cbd6623282	2b92df34-b42e-4cd5-8302-595287d7e812	10395	2026-12-02 13:01:14.439+05:30
c64ba54e-c92a-4a63-9604-34c96ba8777c	582db02f-d515-40cb-b011-8eb0fb3e857e	25c472c7-c7f3-4685-b45c-eeec6c3120a1	49119	2026-12-02 13:01:14.563+05:30
f2e0fc69-5be8-4b58-8b1b-eb719cd8126f	582db02f-d515-40cb-b011-8eb0fb3e857e	980ff67a-bbbd-4bdb-ade8-8f0e189e4025	116645	2026-12-02 13:01:14.563+05:30
2f7f684a-081e-4811-baa9-dec2441fb8f3	582db02f-d515-40cb-b011-8eb0fb3e857e	e0453435-b94a-4bfb-b7d4-be89dff00205	106213	2026-12-02 13:01:14.563+05:30
90db07e9-e131-4326-8995-4f0ac5ef743c	555a5e9c-bc7d-40fa-8cc5-f99873aa9fd1	7759f16f-8e91-48c9-b419-97c84dea53d4	129225	2026-12-02 13:01:14.569+05:30
3da0a75f-eb38-4183-8125-52c1433c9525	58a04962-0fd7-45df-9e2b-717217388b9e	f1ebcdb8-e7a8-4005-9c71-3d4f5c4fd477	49119	2026-12-02 13:01:14.572+05:30
2fd88a89-19ab-4a6f-bed3-05910696901f	58a04962-0fd7-45df-9e2b-717217388b9e	30c0f197-d473-464b-97bb-d541cd80a95e	83727	2026-12-02 13:01:14.572+05:30
76f82ffd-842d-4bc2-9a6b-034bd893a57f	c2e6080c-7bc4-407e-80cb-d63be368402c	c3518bf8-1810-4673-93bc-b999ef8ebb99	65877	2026-12-02 13:01:14.578+05:30
d40c6250-f910-410c-946d-7e6e53aa0cf0	c2e6080c-7bc4-407e-80cb-d63be368402c	6ee38929-f64d-4363-8504-fc229b5cfdab	118377	2026-12-02 13:01:14.578+05:30
25ecba93-bf50-417f-928c-ce3e1788d812	207b5ab7-b3c0-4d1e-8b9e-4d76844b6d06	9f2b37e6-218b-48df-8087-290b7703ac8a	5266	2026-12-02 13:01:14.583+05:30
b4be3550-9b41-4317-a484-4a5a4c5932de	207b5ab7-b3c0-4d1e-8b9e-4d76844b6d06	06a55346-a67e-49f5-9dd3-ff099d58b402	111395	2026-12-02 13:01:14.583+05:30
c1dcfe68-1ad5-4dea-9a6c-36ecb282e678	207b5ab7-b3c0-4d1e-8b9e-4d76844b6d06	e9c07cd2-bf37-4aef-a0b0-8e106485ba29	85407	2026-12-02 13:01:14.583+05:30
b02ada78-c4f5-4165-9d3a-2e4d4b80af61	46a51566-dcd5-49d4-ab0a-dee9f079fdf8	cd820274-0a32-448e-8681-dd68984f69f1	101488	2026-12-02 13:01:14.588+05:30
7a016edd-7f93-4de1-ba26-8460fa2d5f7b	f3a3e7de-1394-4b2d-af99-91e96e63e79c	2932c140-2905-4b0c-949e-ad987eff3a96	73249	2026-12-14 15:22:08.113+05:30
efaf48e5-3e81-4525-a87a-0bbeb008c001	16233126-310f-45af-91f1-76a03aa34b7b	2932c140-2905-4b0c-949e-ad987eff3a96	73249	2026-12-14 15:22:23.045+05:30
b0f7dfe7-adad-48c0-8a05-d70b68aab113	3279119a-f0d8-431c-bc37-28210cf41312	18a4485d-1254-4c02-96e5-e2cf30b082e6	81649	2026-12-14 15:22:42.204+05:30
82989eea-0a32-46b9-933d-e199c2097129	690513ee-07ad-42c9-b35b-885196f2ba51	18a4485d-1254-4c02-96e5-e2cf30b082e6	81649	2026-12-14 15:24:16.889+05:30
d085e035-cfc7-482a-9f87-5b975622561f	9208d040-c7be-47d9-9241-a18fc2cf3754	18a4485d-1254-4c02-96e5-e2cf30b082e6	81649	2026-12-14 15:24:24.048+05:30
403a9415-3bde-48d5-8d73-72f7d7c5c31e	51e7524c-fafe-4824-8660-e2b477548255	fbfc92dd-3d9f-4e5e-8fc0-704b4b7146fa	8836	2026-12-14 16:40:08.421+05:30
2ad292de-8ff2-458a-88f5-f37c6cec2164	7e860088-ba6a-4352-8429-ec15ff720703	f866c340-4c20-40ea-b7de-1f0477326ac7	11246	2026-12-14 16:58:43.31+05:30
bc8ade36-eb9f-427b-a267-3549b3ba054e	7e860088-ba6a-4352-8429-ec15ff720703	18a4485d-1254-4c02-96e5-e2cf30b082e6	38754	2026-12-14 16:58:43.323+05:30
5c9fdbfc-1eea-4a4e-9053-50fa0ae52fb9	b0051232-bca9-4031-9d77-d04e04f94a7b	d5048fe7-11c4-439d-a412-18a86ee5afca	8295	2026-12-18 12:47:26.009+05:30
767daa9d-6f56-4e64-a249-84b5039840f8	3a7af01d-dd10-4b50-a5f7-c0391edaba46	292bcf87-d57b-415d-8f99-b942b4f1ba98	80640	2026-12-18 12:47:26.192+05:30
f3a56a63-3f75-4d36-ab9a-f5037e808d5f	66ae89bc-1120-41fc-bc1c-0dfcadb7cdc6	28b38e3b-dc55-4893-ba15-f4a7c2bf6fed	9345	2026-12-18 12:47:26.425+05:30
6e5d7715-4c9d-416e-8d7c-889c915a9e11	de035ee4-b1c9-402f-b3ba-67cca6d7085a	b6081f9d-eb46-48ef-9829-5c8168b4211c	70665	2026-12-18 12:47:26.647+05:30
03a1cd61-afec-4c87-bb1f-6d1137843926	07627fd6-1529-460e-bd54-29c40532535d	f573fc9c-64a3-4d07-bd64-db5837d85712	6195	2026-12-18 12:47:26.869+05:30
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payments (id, location_id, customer_id, method, amount_cents, received_at, reference, notes, recorded_by_id, voided_at, voided_by_id, void_reason, created_at, updated_at) FROM stdin;
1b256066-528d-4654-91e4-e204d4ff76e7	2c4ea051-0eab-4189-891e-0ce4326326bb	17fdd329-8b54-42fd-8e62-2779421113f1	CREDIT_CARD	103635	2026-09-19 04:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:13.902+05:30	2026-12-02 13:01:13.902+05:30
e2b99c45-01af-4ab9-81c1-138d9ad1ae32	2c4ea051-0eab-4189-891e-0ce4326326bb	3bf68700-c3ea-43fb-8225-e264888d7d36	CREDIT_CARD	54285	2026-09-24 00:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:13.919+05:30	2026-12-02 13:01:13.919+05:30
016623d1-d601-4920-ba87-ac5754981df3	2c4ea051-0eab-4189-891e-0ce4326326bb	4ee85f56-19b8-47e0-8a54-abfa2a8386d8	CREDIT_CARD	6195	2026-09-25 02:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:13.929+05:30	2026-12-02 13:01:13.929+05:30
59bb0bcd-fbfc-4dea-aa01-0638b9bf79d8	2c4ea051-0eab-4189-891e-0ce4326326bb	5bc7b2de-60db-400e-af5f-0d03848a47b6	CREDIT_CARD	124740	2026-09-25 02:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:13.939+05:30	2026-12-02 13:01:13.939+05:30
1a9a3af2-23b0-4dc7-8461-ccafc12207cb	2c4ea051-0eab-4189-891e-0ce4326326bb	4d11988b-ba42-4c7b-bf84-5c1608e4b547	DEBIT	110985	2026-09-28 22:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:13.953+05:30	2026-12-02 13:01:13.953+05:30
31dd3ba3-efe4-4dc2-b0de-d32a94711d8f	2c4ea051-0eab-4189-891e-0ce4326326bb	4ca43d02-080c-48db-bf17-0364e0499124	DEBIT	77490	2026-09-28 21:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:13.963+05:30	2026-12-02 13:01:13.963+05:30
f5b77a35-733b-4fe0-9712-859b2cb2d960	2c4ea051-0eab-4189-891e-0ce4326326bb	00de9948-6706-40c6-9757-5c78160d6f64	CASH	72240	2026-10-04 04:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:13.972+05:30	2026-12-02 13:01:13.972+05:30
a4b15fc5-8f8a-498d-ac23-e4b6f65f3735	2c4ea051-0eab-4189-891e-0ce4326326bb	3bf68700-c3ea-43fb-8225-e264888d7d36	CREDIT_CARD	54285	2026-10-06 02:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:13.983+05:30	2026-12-02 13:01:13.983+05:30
c23be2fa-ff8f-47b5-81f0-826aa1d3b996	2c4ea051-0eab-4189-891e-0ce4326326bb	5bc7b2de-60db-400e-af5f-0d03848a47b6	E_TRANSFER	85890	2026-10-07 03:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:13.997+05:30	2026-12-02 13:01:13.997+05:30
785f637d-373f-4454-9d97-e0cd42aa0d6e	2c4ea051-0eab-4189-891e-0ce4326326bb	5b81d201-be09-49d7-97a9-fdd676ee61bf	CREDIT_CARD	109935	2026-10-07 23:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.005+05:30	2026-12-02 13:01:14.005+05:30
3a052218-3576-4bb0-acd1-fa41d27f2142	2c4ea051-0eab-4189-891e-0ce4326326bb	5bc7b2de-60db-400e-af5f-0d03848a47b6	CREDIT_CARD	12495	2026-10-08 22:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.014+05:30	2026-12-02 13:01:14.014+05:30
27cc35a9-479e-4dea-b6d0-e6b1609a6245	2c4ea051-0eab-4189-891e-0ce4326326bb	4d11988b-ba42-4c7b-bf84-5c1608e4b547	CASH	106785	2026-10-10 00:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.023+05:30	2026-12-02 13:01:14.023+05:30
4e494a0d-b5e0-4dd3-86b3-e3d81ac69386	2c4ea051-0eab-4189-891e-0ce4326326bb	5b81d201-be09-49d7-97a9-fdd676ee61bf	CREDIT_CARD	89040	2026-10-10 21:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.037+05:30	2026-12-02 13:01:14.037+05:30
14bdae9e-430a-4ebb-aa92-b6c3e7bae91a	e1774a18-9527-4061-af9f-3b85bb0f0529	140ea1dd-2c8f-4d87-87b0-be42b5c0ac7a	DEBIT	54285	2026-10-13 03:30:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.046+05:30	2026-12-02 13:01:14.046+05:30
ddc07b47-d38b-4bfa-95b5-dc21be3a91ee	2c4ea051-0eab-4189-891e-0ce4326326bb	3bf68700-c3ea-43fb-8225-e264888d7d36	CASH	9345	2026-10-15 03:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.053+05:30	2026-12-02 13:01:14.053+05:30
ded335bc-014d-4bd3-b0f6-8369940efb11	2c4ea051-0eab-4189-891e-0ce4326326bb	cc2cd27f-9187-45a7-bfd3-ad1bef5283ba	CREDIT_CARD	110985	2026-10-15 23:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.066+05:30	2026-12-02 13:01:14.066+05:30
c29faf95-115b-4c53-aa0b-446d307df584	2c4ea051-0eab-4189-891e-0ce4326326bb	3bf68700-c3ea-43fb-8225-e264888d7d36	CREDIT_CARD	80640	2026-10-19 22:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.081+05:30	2026-12-02 13:01:14.081+05:30
d1675b9b-2af4-4628-aaa1-301f8a3d189d	2c4ea051-0eab-4189-891e-0ce4326326bb	3bf68700-c3ea-43fb-8225-e264888d7d36	E_TRANSFER	6195	2026-10-20 02:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.088+05:30	2026-12-02 13:01:14.088+05:30
324084c7-49e4-446c-8817-b9e52625db3e	2c4ea051-0eab-4189-891e-0ce4326326bb	cc2cd27f-9187-45a7-bfd3-ad1bef5283ba	CREDIT_CARD	124740	2026-10-22 22:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.107+05:30	2026-12-02 13:01:14.107+05:30
f3b5fb80-8b5a-4c57-a451-09a11831aeb8	2c4ea051-0eab-4189-891e-0ce4326326bb	fcdc71de-ed25-4dc3-8a0f-3b7e728115a6	CREDIT_CARD	139440	2026-10-25 00:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.116+05:30	2026-12-02 13:01:14.116+05:30
05848902-9c90-46d3-afe4-a4a0a35ef269	2c4ea051-0eab-4189-891e-0ce4326326bb	4ca43d02-080c-48db-bf17-0364e0499124	CASH	170835	2026-10-28 03:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.13+05:30	2026-12-02 13:01:14.13+05:30
aa5c2cf4-788b-40bb-a1ef-06796dfe6c05	2c4ea051-0eab-4189-891e-0ce4326326bb	140ea1dd-2c8f-4d87-87b0-be42b5c0ac7a	CREDIT_CARD	151935	2026-10-29 00:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.138+05:30	2026-12-02 13:01:14.138+05:30
9f4cb960-41f0-46e4-ad3f-eef40094aa55	2c4ea051-0eab-4189-891e-0ce4326326bb	a240a5ea-6d0f-4d68-ac36-58aab32f8a51	CREDIT_CARD	85890	2026-11-01 02:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.147+05:30	2026-12-02 13:01:14.147+05:30
f875ba00-e8bc-4adb-9d0d-0085e9a78e35	2c4ea051-0eab-4189-891e-0ce4326326bb	4ca43d02-080c-48db-bf17-0364e0499124	E_TRANSFER	6195	2026-11-03 03:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.154+05:30	2026-12-02 13:01:14.154+05:30
fee32da3-5f65-41d1-97c9-f4f2cbcea700	2c4ea051-0eab-4189-891e-0ce4326326bb	4d11988b-ba42-4c7b-bf84-5c1608e4b547	DEBIT	93135	2026-11-06 22:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.163+05:30	2026-12-02 13:01:14.163+05:30
3ddd66df-ba12-4464-96e6-20109110d398	e1774a18-9527-4061-af9f-3b85bb0f0529	df9016b1-7b74-4a4a-a540-42cbbc3e2264	E_TRANSFER	80640	2026-11-13 03:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.189+05:30	2026-12-02 13:01:14.189+05:30
48d2648e-b755-4971-b5c5-2e658d06cc4f	e1774a18-9527-4061-af9f-3b85bb0f0529	fcdc71de-ed25-4dc3-8a0f-3b7e728115a6	CREDIT_CARD	131040	2026-11-14 05:30:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.199+05:30	2026-12-02 13:01:14.199+05:30
15d09fe8-6bf5-41d7-b45a-2f398c014aa7	2c4ea051-0eab-4189-891e-0ce4326326bb	a240a5ea-6d0f-4d68-ac36-58aab32f8a51	CREDIT_CARD	6195	2026-11-14 23:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.206+05:30	2026-12-02 13:01:14.206+05:30
d43e4e5e-0cf6-4e1b-9bb2-537895d74639	e1774a18-9527-4061-af9f-3b85bb0f0529	bc128b35-33b5-40e7-aff2-a433c3f676d9	CREDIT_CARD	10395	2026-11-17 22:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.226+05:30	2026-12-02 13:01:14.226+05:30
41c29c09-9cf7-466f-97fd-2b4e7a68accc	2c4ea051-0eab-4189-891e-0ce4326326bb	4ca43d02-080c-48db-bf17-0364e0499124	CASH	8295	2026-11-20 04:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.233+05:30	2026-12-02 13:01:14.233+05:30
e774af90-3045-4d16-86a9-5f93c39f7c13	e1774a18-9527-4061-af9f-3b85bb0f0529	4ee85f56-19b8-47e0-8a54-abfa2a8386d8	CREDIT_CARD	6195	2026-11-24 00:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.241+05:30	2026-12-02 13:01:14.241+05:30
0365029a-a161-4d70-a230-852161b8669e	2c4ea051-0eab-4189-891e-0ce4326326bb	473d4517-86b8-4fe5-8235-fad0ba05987b	DEBIT	94290	2026-11-24 02:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.249+05:30	2026-12-02 13:01:14.249+05:30
421141f7-c5fa-4249-8df4-ad0db657ab18	e1774a18-9527-4061-af9f-3b85bb0f0529	df9016b1-7b74-4a4a-a540-42cbbc3e2264	E_TRANSFER	128835	2026-11-25 03:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.26+05:30	2026-12-02 13:01:14.26+05:30
694be640-d5ad-4065-b001-bcd8739f58cc	2c4ea051-0eab-4189-891e-0ce4326326bb	74c62ea8-c9d0-49ae-b612-0229d337b476	E_TRANSFER	156135	2026-11-26 04:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.29+05:30	2026-12-02 13:01:14.29+05:30
e416eb5f-d02d-401a-b1d6-563d5f33d37f	2c4ea051-0eab-4189-891e-0ce4326326bb	00de9948-6706-40c6-9757-5c78160d6f64	E_TRANSFER	90090	2026-11-29 01:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.333+05:30	2026-12-02 13:01:14.333+05:30
633e19d2-8ad1-42a8-8f44-479021c1c5a2	2c4ea051-0eab-4189-891e-0ce4326326bb	00de9948-6706-40c6-9757-5c78160d6f64	CREDIT_CARD	90090	2026-11-30 23:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.367+05:30	2026-12-02 13:01:14.367+05:30
1ca7fe8a-4597-4ca2-a429-cc59a94935e3	2c4ea051-0eab-4189-891e-0ce4326326bb	3991d34b-6194-40f9-b9a9-a73785cc3b3c	DEBIT	80640	2026-12-01 05:00:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.388+05:30	2026-12-02 13:01:14.388+05:30
1e6f2eae-904a-45a8-9dd2-e9d797bb9abe	e1774a18-9527-4061-af9f-3b85bb0f0529	74c62ea8-c9d0-49ae-b612-0229d337b476	CREDIT_CARD	102690	2026-12-01 04:00:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.4+05:30	2026-12-02 13:01:14.4+05:30
d44c419f-9f8f-4615-9ed4-afda1ea4012f	e1774a18-9527-4061-af9f-3b85bb0f0529	4ee85f56-19b8-47e0-8a54-abfa2a8386d8	DEBIT	6195	2026-11-30 23:30:00+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.411+05:30	2026-12-02 13:01:14.411+05:30
db761c04-3687-4762-9c36-27cbd6623282	2c4ea051-0eab-4189-891e-0ce4326326bb	4ca43d02-080c-48db-bf17-0364e0499124	DEBIT	10395	2026-12-02 00:30:00+05:30	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N	2026-12-02 13:01:14.439+05:30	2026-12-02 13:01:14.439+05:30
582db02f-d515-40cb-b011-8eb0fb3e857e	e1774a18-9527-4061-af9f-3b85bb0f0529	01ae4087-bd50-43a9-98e8-dad55f52645b	E_TRANSFER	271977	2026-12-02 22:30:00+05:30	CHQ 457054	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.563+05:30	2026-12-02 13:01:14.563+05:30
555a5e9c-bc7d-40fa-8cc5-f99873aa9fd1	2c4ea051-0eab-4189-891e-0ce4326326bb	2a6552f3-b970-4601-9fb5-69c6bdfb2fd0	CHEQUE	129225	2026-10-30 21:30:00+05:30	CHQ 323840	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.569+05:30	2026-12-02 13:01:14.569+05:30
58a04962-0fd7-45df-9e2b-717217388b9e	2c4ea051-0eab-4189-891e-0ce4326326bb	9777f9c8-23f4-4704-ab43-448f68b66477	CHEQUE	132846	2026-11-28 22:30:00+05:30	CHQ 820678	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.572+05:30	2026-12-02 13:01:14.572+05:30
c2e6080c-7bc4-407e-80cb-d63be368402c	e1774a18-9527-4061-af9f-3b85bb0f0529	9777f9c8-23f4-4704-ab43-448f68b66477	E_TRANSFER	184254	2026-12-02 22:30:00+05:30	CHQ 769740	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.578+05:30	2026-12-02 13:01:14.578+05:30
207b5ab7-b3c0-4d1e-8b9e-4d76844b6d06	e1774a18-9527-4061-af9f-3b85bb0f0529	4be877ef-72b4-4edb-a117-772de62348eb	CHEQUE	202068	2026-12-02 22:30:00+05:30	CHQ 082311	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.583+05:30	2026-12-02 13:01:14.583+05:30
46a51566-dcd5-49d4-ab0a-dee9f079fdf8	2c4ea051-0eab-4189-891e-0ce4326326bb	a2b6084b-7f96-4d34-9507-5a724d21c281	CHEQUE	101488	2026-11-30 22:30:00+05:30	CHQ 631945	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-02 13:01:14.588+05:30	2026-12-02 13:01:14.588+05:30
f3a3e7de-1394-4b2d-af99-91e96e63e79c	2c4ea051-0eab-4189-891e-0ce4326326bb	37f9c1c2-ec51-4d2f-82ac-4216113f7260	E_TRANSFER	73249	2026-12-14 15:22:08.093+05:30	E2E-PAY	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:22:08.405+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	Test payment (e2e)	2026-12-14 15:22:08.094+05:30	2026-12-14 15:22:08.406+05:30
3279119a-f0d8-431c-bc37-28210cf41312	2c4ea051-0eab-4189-891e-0ce4326326bb	37f9c1c2-ec51-4d2f-82ac-4216113f7260	E_TRANSFER	81649	2026-12-14 15:22:42.191+05:30	E2E-PAY	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:22:42.488+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	Test payment (e2e)	2026-12-14 15:22:42.192+05:30	2026-12-14 15:22:42.489+05:30
690513ee-07ad-42c9-b35b-885196f2ba51	2c4ea051-0eab-4189-891e-0ce4326326bb	37f9c1c2-ec51-4d2f-82ac-4216113f7260	E_TRANSFER	81649	2026-12-14 15:24:16.873+05:30	E2E-PAY	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:24:17.213+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	Test payment (e2e)	2026-12-14 15:24:16.875+05:30	2026-12-14 15:24:17.214+05:30
9208d040-c7be-47d9-9241-a18fc2cf3754	2c4ea051-0eab-4189-891e-0ce4326326bb	37f9c1c2-ec51-4d2f-82ac-4216113f7260	E_TRANSFER	81649	2026-12-14 15:24:24.036+05:30	E2E-PAY	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 15:24:24.433+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	Test payment (e2e)	2026-12-14 15:24:24.037+05:30	2026-12-14 15:24:24.434+05:30
e26199a8-d26c-4ce8-949b-7338a13d8388	e1774a18-9527-4061-af9f-3b85bb0f0529	37f9c1c2-ec51-4d2f-82ac-4216113f7260	CREDIT_CARD	50000	2026-12-14 16:50:28.398+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-14 16:59:51.384+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	not using	2026-12-14 16:50:28.4+05:30	2026-12-14 16:59:51.385+05:30
16233126-310f-45af-91f1-76a03aa34b7b	2c4ea051-0eab-4189-891e-0ce4326326bb	37f9c1c2-ec51-4d2f-82ac-4216113f7260	E_TRANSFER	73249	2026-12-14 15:22:23.031+05:30	E2E-PAY	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-14 17:08:43.614+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	Reset after testing	2026-12-14 15:22:23.033+05:30	2026-12-14 17:08:43.616+05:30
51e7524c-fafe-4824-8660-e2b477548255	e1774a18-9527-4061-af9f-3b85bb0f0529	a2b6084b-7f96-4d34-9507-5a724d21c281	CHEQUE	8836	2026-12-14 16:40:08.403+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-14 17:08:43.716+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	Reset after testing	2026-12-14 16:40:08.405+05:30	2026-12-14 17:08:43.717+05:30
7e860088-ba6a-4352-8429-ec15ff720703	2c4ea051-0eab-4189-891e-0ce4326326bb	37f9c1c2-ec51-4d2f-82ac-4216113f7260	CHEQUE	50000	2026-12-14 16:58:43.302+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-14 17:08:43.798+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	Reset after testing	2026-12-14 16:58:43.303+05:30	2026-12-14 17:08:43.799+05:30
b0051232-bca9-4031-9d77-d04e04f94a7b	2c4ea051-0eab-4189-891e-0ce4326326bb	17fdd329-8b54-42fd-8e62-2779421113f1	CREDIT_CARD	8295	2026-12-18 12:47:25.993+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-18 12:47:25.994+05:30	2026-12-18 12:47:25.994+05:30
3a7af01d-dd10-4b50-a5f7-c0391edaba46	2c4ea051-0eab-4189-891e-0ce4326326bb	3bf68700-c3ea-43fb-8225-e264888d7d36	DEBIT	80640	2026-12-18 12:47:26.184+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-18 12:47:26.185+05:30	2026-12-18 12:47:26.185+05:30
66ae89bc-1120-41fc-bc1c-0dfcadb7cdc6	2c4ea051-0eab-4189-891e-0ce4326326bb	3991d34b-6194-40f9-b9a9-a73785cc3b3c	CASH	9345	2026-12-18 12:47:26.42+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-18 12:47:26.421+05:30	2026-12-18 12:47:26.421+05:30
de035ee4-b1c9-402f-b3ba-67cca6d7085a	e1774a18-9527-4061-af9f-3b85bb0f0529	bc128b35-33b5-40e7-aff2-a433c3f676d9	E_TRANSFER	70665	2026-12-18 12:47:26.641+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-18 12:47:26.642+05:30	2026-12-18 12:47:26.642+05:30
07627fd6-1529-460e-bd54-29c40532535d	e1774a18-9527-4061-af9f-3b85bb0f0529	a240a5ea-6d0f-4d68-ac36-58aab32f8a51	CASH	6195	2026-12-18 12:47:26.865+05:30	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N	\N	2026-12-18 12:47:26.866+05:30	2026-12-18 12:47:26.866+05:30
\.


--
-- Data for Name: price_tiers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.price_tiers (id, code, name, is_default, sort_order, created_at, updated_at, deleted_at) FROM stdin;
628064ca-ebf7-4201-86c0-8d9da309fd90	RETAIL	Retail	t	0	2026-12-02 13:01:13.088+05:30	2026-12-02 13:01:13.088+05:30	\N
84f3a70e-fba4-4534-b071-61aa1dcb2cf6	DEALER	Dealer	f	1	2026-12-02 13:01:13.088+05:30	2026-12-02 13:01:13.088+05:30	\N
617a5ded-b055-4994-9a7e-00731b4b271f	FLEET	Fleet	f	2	2026-12-02 13:01:13.088+05:30	2026-12-02 13:01:13.088+05:30	\N
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sessions (id, user_id, acting_user_id, active_location_id, ip_address, user_agent, created_at, last_seen_at, expires_at, revoked_at) FROM stdin;
\.


--
-- Data for Name: stock_count_lines; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.stock_count_lines (count_id, item_id, counted, counted_at, counted_by_id, expected, difference, value_cents) FROM stdin;
a72d12c9-b2a0-4341-99cf-088f06744213	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	\N	\N	\N	\N	\N	\N
a72d12c9-b2a0-4341-99cf-088f06744213	ad622377-2c57-4d83-bd9f-50d7aebbc153	\N	\N	\N	\N	\N	\N
a72d12c9-b2a0-4341-99cf-088f06744213	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	\N	\N	\N	\N	\N	\N
a72d12c9-b2a0-4341-99cf-088f06744213	e6164b6e-c966-4b3e-b898-f21019b6e7b6	\N	\N	\N	\N	\N	\N
a72d12c9-b2a0-4341-99cf-088f06744213	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	\N	\N	\N	\N	\N	\N
a72d12c9-b2a0-4341-99cf-088f06744213	4fabb643-b011-4861-8025-9fb255d0ef3e	\N	\N	\N	\N	\N	\N
a72d12c9-b2a0-4341-99cf-088f06744213	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	\N	\N	\N	\N	\N	\N
a72d12c9-b2a0-4341-99cf-088f06744213	6593d793-3b89-4783-96ad-061a875073f7	\N	\N	\N	\N	\N	\N
a72d12c9-b2a0-4341-99cf-088f06744213	47c0c63f-379a-458a-9324-0795de6b5eda	\N	\N	\N	\N	\N	\N
a72d12c9-b2a0-4341-99cf-088f06744213	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	\N	\N	\N	\N	\N	\N
a72d12c9-b2a0-4341-99cf-088f06744213	62924c20-3883-466f-8f35-3994f9610a07	\N	\N	\N	\N	\N	\N
c24834a0-c0a6-47e0-b136-feedaca36a50	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	\N	\N	\N	\N	\N	\N
c24834a0-c0a6-47e0-b136-feedaca36a50	ad622377-2c57-4d83-bd9f-50d7aebbc153	\N	\N	\N	\N	\N	\N
c24834a0-c0a6-47e0-b136-feedaca36a50	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	\N	\N	\N	\N	\N	\N
c24834a0-c0a6-47e0-b136-feedaca36a50	e6164b6e-c966-4b3e-b898-f21019b6e7b6	\N	\N	\N	\N	\N	\N
c24834a0-c0a6-47e0-b136-feedaca36a50	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	\N	\N	\N	\N	\N	\N
c24834a0-c0a6-47e0-b136-feedaca36a50	4fabb643-b011-4861-8025-9fb255d0ef3e	\N	\N	\N	\N	\N	\N
c24834a0-c0a6-47e0-b136-feedaca36a50	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	\N	\N	\N	\N	\N	\N
c24834a0-c0a6-47e0-b136-feedaca36a50	6593d793-3b89-4783-96ad-061a875073f7	\N	\N	\N	\N	\N	\N
c24834a0-c0a6-47e0-b136-feedaca36a50	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	\N	\N	\N	\N	\N	\N
c24834a0-c0a6-47e0-b136-feedaca36a50	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	\N	\N	\N	\N	\N	\N
c24834a0-c0a6-47e0-b136-feedaca36a50	62924c20-3883-466f-8f35-3994f9610a07	\N	\N	\N	\N	\N	\N
65c0fe93-9f70-457d-bd08-d19e69d32c7b	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	\N	\N	\N	\N	\N	\N
65c0fe93-9f70-457d-bd08-d19e69d32c7b	ad622377-2c57-4d83-bd9f-50d7aebbc153	\N	\N	\N	\N	\N	\N
a72d12c9-b2a0-4341-99cf-088f06744213	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	37.000	2026-12-17 11:23:25.449+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	36.000	1.000	660
c24834a0-c0a6-47e0-b136-feedaca36a50	47c0c63f-379a-458a-9324-0795de6b5eda	29.000	2026-12-17 11:23:25.565+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	28.000	1.000	2475
61d4cd62-3ed9-4929-aa13-e2726a6c5c84	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	\N	\N	\N	\N	\N	\N
61d4cd62-3ed9-4929-aa13-e2726a6c5c84	ad622377-2c57-4d83-bd9f-50d7aebbc153	\N	\N	\N	\N	\N	\N
61d4cd62-3ed9-4929-aa13-e2726a6c5c84	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	\N	\N	\N	\N	\N	\N
61d4cd62-3ed9-4929-aa13-e2726a6c5c84	e6164b6e-c966-4b3e-b898-f21019b6e7b6	\N	\N	\N	\N	\N	\N
61d4cd62-3ed9-4929-aa13-e2726a6c5c84	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	\N	\N	\N	\N	\N	\N
61d4cd62-3ed9-4929-aa13-e2726a6c5c84	4fabb643-b011-4861-8025-9fb255d0ef3e	\N	\N	\N	\N	\N	\N
61d4cd62-3ed9-4929-aa13-e2726a6c5c84	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	\N	\N	\N	\N	\N	\N
61d4cd62-3ed9-4929-aa13-e2726a6c5c84	6593d793-3b89-4783-96ad-061a875073f7	\N	\N	\N	\N	\N	\N
61d4cd62-3ed9-4929-aa13-e2726a6c5c84	47c0c63f-379a-458a-9324-0795de6b5eda	\N	\N	\N	\N	\N	\N
61d4cd62-3ed9-4929-aa13-e2726a6c5c84	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	\N	\N	\N	\N	\N	\N
61d4cd62-3ed9-4929-aa13-e2726a6c5c84	62924c20-3883-466f-8f35-3994f9610a07	\N	\N	\N	\N	\N	\N
db485117-57e4-4277-bbd8-c943f598a5b0	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	\N	\N	\N	\N	\N	\N
db485117-57e4-4277-bbd8-c943f598a5b0	ad622377-2c57-4d83-bd9f-50d7aebbc153	\N	\N	\N	\N	\N	\N
db485117-57e4-4277-bbd8-c943f598a5b0	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	\N	\N	\N	\N	\N	\N
db485117-57e4-4277-bbd8-c943f598a5b0	e6164b6e-c966-4b3e-b898-f21019b6e7b6	\N	\N	\N	\N	\N	\N
db485117-57e4-4277-bbd8-c943f598a5b0	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	\N	\N	\N	\N	\N	\N
db485117-57e4-4277-bbd8-c943f598a5b0	4fabb643-b011-4861-8025-9fb255d0ef3e	\N	\N	\N	\N	\N	\N
db485117-57e4-4277-bbd8-c943f598a5b0	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	\N	\N	\N	\N	\N	\N
db485117-57e4-4277-bbd8-c943f598a5b0	6593d793-3b89-4783-96ad-061a875073f7	\N	\N	\N	\N	\N	\N
db485117-57e4-4277-bbd8-c943f598a5b0	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	\N	\N	\N	\N	\N	\N
db485117-57e4-4277-bbd8-c943f598a5b0	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	\N	\N	\N	\N	\N	\N
db485117-57e4-4277-bbd8-c943f598a5b0	62924c20-3883-466f-8f35-3994f9610a07	\N	\N	\N	\N	\N	\N
d7073f6e-8dd4-4800-8bb0-66f3763a50d6	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	37.000	2026-12-17 11:27:58.755+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	36.000	1.000	660
e677907a-3f83-49bc-b820-a7626d7cef40	47c0c63f-379a-458a-9324-0795de6b5eda	29.000	2026-12-17 11:27:59.738+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	28.000	1.000	2475
61d4cd62-3ed9-4929-aa13-e2726a6c5c84	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	38.000	2026-12-17 11:24:37.807+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	37.000	1.000	660
db485117-57e4-4277-bbd8-c943f598a5b0	47c0c63f-379a-458a-9324-0795de6b5eda	30.000	2026-12-17 11:24:38.257+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	29.000	1.000	2475
c39a785f-2726-431d-885b-e5e7d7921060	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	\N	\N	\N	\N	\N	\N
c39a785f-2726-431d-885b-e5e7d7921060	ad622377-2c57-4d83-bd9f-50d7aebbc153	\N	\N	\N	\N	\N	\N
c39a785f-2726-431d-885b-e5e7d7921060	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	\N	\N	\N	\N	\N	\N
c39a785f-2726-431d-885b-e5e7d7921060	e6164b6e-c966-4b3e-b898-f21019b6e7b6	\N	\N	\N	\N	\N	\N
c39a785f-2726-431d-885b-e5e7d7921060	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	\N	\N	\N	\N	\N	\N
c39a785f-2726-431d-885b-e5e7d7921060	4fabb643-b011-4861-8025-9fb255d0ef3e	\N	\N	\N	\N	\N	\N
c39a785f-2726-431d-885b-e5e7d7921060	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	\N	\N	\N	\N	\N	\N
c39a785f-2726-431d-885b-e5e7d7921060	6593d793-3b89-4783-96ad-061a875073f7	\N	\N	\N	\N	\N	\N
c39a785f-2726-431d-885b-e5e7d7921060	47c0c63f-379a-458a-9324-0795de6b5eda	\N	\N	\N	\N	\N	\N
c39a785f-2726-431d-885b-e5e7d7921060	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	\N	\N	\N	\N	\N	\N
c39a785f-2726-431d-885b-e5e7d7921060	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	\N	\N	\N	\N	\N	\N
c39a785f-2726-431d-885b-e5e7d7921060	62924c20-3883-466f-8f35-3994f9610a07	\N	\N	\N	\N	\N	\N
6ebff5db-8d10-47d2-887d-45800e464c8a	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	\N	\N	\N	\N	\N	\N
6ebff5db-8d10-47d2-887d-45800e464c8a	ad622377-2c57-4d83-bd9f-50d7aebbc153	\N	\N	\N	\N	\N	\N
6ebff5db-8d10-47d2-887d-45800e464c8a	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	\N	\N	\N	\N	\N	\N
6ebff5db-8d10-47d2-887d-45800e464c8a	e6164b6e-c966-4b3e-b898-f21019b6e7b6	\N	\N	\N	\N	\N	\N
6ebff5db-8d10-47d2-887d-45800e464c8a	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	\N	\N	\N	\N	\N	\N
6ebff5db-8d10-47d2-887d-45800e464c8a	4fabb643-b011-4861-8025-9fb255d0ef3e	\N	\N	\N	\N	\N	\N
6ebff5db-8d10-47d2-887d-45800e464c8a	47c0c63f-379a-458a-9324-0795de6b5eda	\N	\N	\N	\N	\N	\N
6ebff5db-8d10-47d2-887d-45800e464c8a	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	\N	\N	\N	\N	\N	\N
6ebff5db-8d10-47d2-887d-45800e464c8a	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	\N	\N	\N	\N	\N	\N
6ebff5db-8d10-47d2-887d-45800e464c8a	62924c20-3883-466f-8f35-3994f9610a07	\N	\N	\N	\N	\N	\N
6ebff5db-8d10-47d2-887d-45800e464c8a	6593d793-3b89-4783-96ad-061a875073f7	2.000	2026-12-17 11:25:26.378+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N
6ebff5db-8d10-47d2-887d-45800e464c8a	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	5.000	2026-12-17 11:25:26.422+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N
82c73bc6-8d9b-4556-8def-39dafbe104b3	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	\N	\N	\N	\N	\N	\N
82c73bc6-8d9b-4556-8def-39dafbe104b3	ad622377-2c57-4d83-bd9f-50d7aebbc153	\N	\N	\N	\N	\N	\N
82c73bc6-8d9b-4556-8def-39dafbe104b3	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	\N	\N	\N	\N	\N	\N
82c73bc6-8d9b-4556-8def-39dafbe104b3	e6164b6e-c966-4b3e-b898-f21019b6e7b6	\N	\N	\N	\N	\N	\N
82c73bc6-8d9b-4556-8def-39dafbe104b3	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	\N	\N	\N	\N	\N	\N
82c73bc6-8d9b-4556-8def-39dafbe104b3	4fabb643-b011-4861-8025-9fb255d0ef3e	\N	\N	\N	\N	\N	\N
82c73bc6-8d9b-4556-8def-39dafbe104b3	47c0c63f-379a-458a-9324-0795de6b5eda	\N	\N	\N	\N	\N	\N
82c73bc6-8d9b-4556-8def-39dafbe104b3	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	\N	\N	\N	\N	\N	\N
82c73bc6-8d9b-4556-8def-39dafbe104b3	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	\N	\N	\N	\N	\N	\N
82c73bc6-8d9b-4556-8def-39dafbe104b3	62924c20-3883-466f-8f35-3994f9610a07	\N	\N	\N	\N	\N	\N
82c73bc6-8d9b-4556-8def-39dafbe104b3	6593d793-3b89-4783-96ad-061a875073f7	2.000	2026-12-17 11:26:43.26+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N
82c73bc6-8d9b-4556-8def-39dafbe104b3	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	5.000	2026-12-17 11:26:43.309+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N	\N
d7073f6e-8dd4-4800-8bb0-66f3763a50d6	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	\N	\N	\N	\N	\N	\N
d7073f6e-8dd4-4800-8bb0-66f3763a50d6	ad622377-2c57-4d83-bd9f-50d7aebbc153	\N	\N	\N	\N	\N	\N
d7073f6e-8dd4-4800-8bb0-66f3763a50d6	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	\N	\N	\N	\N	\N	\N
d7073f6e-8dd4-4800-8bb0-66f3763a50d6	e6164b6e-c966-4b3e-b898-f21019b6e7b6	\N	\N	\N	\N	\N	\N
d7073f6e-8dd4-4800-8bb0-66f3763a50d6	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	\N	\N	\N	\N	\N	\N
d7073f6e-8dd4-4800-8bb0-66f3763a50d6	4fabb643-b011-4861-8025-9fb255d0ef3e	\N	\N	\N	\N	\N	\N
d7073f6e-8dd4-4800-8bb0-66f3763a50d6	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	\N	\N	\N	\N	\N	\N
d7073f6e-8dd4-4800-8bb0-66f3763a50d6	6593d793-3b89-4783-96ad-061a875073f7	\N	\N	\N	\N	\N	\N
d7073f6e-8dd4-4800-8bb0-66f3763a50d6	47c0c63f-379a-458a-9324-0795de6b5eda	\N	\N	\N	\N	\N	\N
d7073f6e-8dd4-4800-8bb0-66f3763a50d6	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	\N	\N	\N	\N	\N	\N
d7073f6e-8dd4-4800-8bb0-66f3763a50d6	62924c20-3883-466f-8f35-3994f9610a07	\N	\N	\N	\N	\N	\N
e677907a-3f83-49bc-b820-a7626d7cef40	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	\N	\N	\N	\N	\N	\N
e677907a-3f83-49bc-b820-a7626d7cef40	ad622377-2c57-4d83-bd9f-50d7aebbc153	\N	\N	\N	\N	\N	\N
e677907a-3f83-49bc-b820-a7626d7cef40	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	\N	\N	\N	\N	\N	\N
e677907a-3f83-49bc-b820-a7626d7cef40	e6164b6e-c966-4b3e-b898-f21019b6e7b6	\N	\N	\N	\N	\N	\N
e677907a-3f83-49bc-b820-a7626d7cef40	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	\N	\N	\N	\N	\N	\N
e677907a-3f83-49bc-b820-a7626d7cef40	4fabb643-b011-4861-8025-9fb255d0ef3e	\N	\N	\N	\N	\N	\N
e677907a-3f83-49bc-b820-a7626d7cef40	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	\N	\N	\N	\N	\N	\N
e677907a-3f83-49bc-b820-a7626d7cef40	6593d793-3b89-4783-96ad-061a875073f7	\N	\N	\N	\N	\N	\N
e677907a-3f83-49bc-b820-a7626d7cef40	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	\N	\N	\N	\N	\N	\N
e677907a-3f83-49bc-b820-a7626d7cef40	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	\N	\N	\N	\N	\N	\N
e677907a-3f83-49bc-b820-a7626d7cef40	62924c20-3883-466f-8f35-3994f9610a07	\N	\N	\N	\N	\N	\N
69de0683-6593-4cf9-9912-6097dd68b4d8	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	\N	\N	\N	\N	\N	\N
69de0683-6593-4cf9-9912-6097dd68b4d8	ad622377-2c57-4d83-bd9f-50d7aebbc153	\N	\N	\N	\N	\N	\N
69de0683-6593-4cf9-9912-6097dd68b4d8	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	\N	\N	\N	\N	\N	\N
69de0683-6593-4cf9-9912-6097dd68b4d8	e6164b6e-c966-4b3e-b898-f21019b6e7b6	\N	\N	\N	\N	\N	\N
69de0683-6593-4cf9-9912-6097dd68b4d8	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	\N	\N	\N	\N	\N	\N
69de0683-6593-4cf9-9912-6097dd68b4d8	4fabb643-b011-4861-8025-9fb255d0ef3e	\N	\N	\N	\N	\N	\N
69de0683-6593-4cf9-9912-6097dd68b4d8	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	\N	\N	\N	\N	\N	\N
69de0683-6593-4cf9-9912-6097dd68b4d8	6593d793-3b89-4783-96ad-061a875073f7	\N	\N	\N	\N	\N	\N
69de0683-6593-4cf9-9912-6097dd68b4d8	47c0c63f-379a-458a-9324-0795de6b5eda	\N	\N	\N	\N	\N	\N
69de0683-6593-4cf9-9912-6097dd68b4d8	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	\N	\N	\N	\N	\N	\N
69de0683-6593-4cf9-9912-6097dd68b4d8	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	\N	\N	\N	\N	\N	\N
69de0683-6593-4cf9-9912-6097dd68b4d8	62924c20-3883-466f-8f35-3994f9610a07	\N	\N	\N	\N	\N	\N
65c0fe93-9f70-457d-bd08-d19e69d32c7b	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	\N	\N	\N	\N	\N	\N
65c0fe93-9f70-457d-bd08-d19e69d32c7b	e6164b6e-c966-4b3e-b898-f21019b6e7b6	\N	\N	\N	\N	\N	\N
65c0fe93-9f70-457d-bd08-d19e69d32c7b	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	\N	\N	\N	\N	\N	\N
65c0fe93-9f70-457d-bd08-d19e69d32c7b	4fabb643-b011-4861-8025-9fb255d0ef3e	\N	\N	\N	\N	\N	\N
65c0fe93-9f70-457d-bd08-d19e69d32c7b	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	\N	\N	\N	\N	\N	\N
65c0fe93-9f70-457d-bd08-d19e69d32c7b	47c0c63f-379a-458a-9324-0795de6b5eda	\N	\N	\N	\N	\N	\N
65c0fe93-9f70-457d-bd08-d19e69d32c7b	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	\N	\N	\N	\N	\N	\N
65c0fe93-9f70-457d-bd08-d19e69d32c7b	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	\N	\N	\N	\N	\N	\N
65c0fe93-9f70-457d-bd08-d19e69d32c7b	62924c20-3883-466f-8f35-3994f9610a07	\N	\N	\N	\N	\N	\N
65c0fe93-9f70-457d-bd08-d19e69d32c7b	6593d793-3b89-4783-96ad-061a875073f7	1.000	2026-12-17 11:49:33.438+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	7.000	-6.000	-131670
be1e3036-089f-4476-94f3-f2edf477a968	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	\N	\N	\N	\N	\N	\N
be1e3036-089f-4476-94f3-f2edf477a968	ad622377-2c57-4d83-bd9f-50d7aebbc153	\N	\N	\N	\N	\N	\N
be1e3036-089f-4476-94f3-f2edf477a968	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	\N	\N	\N	\N	\N	\N
be1e3036-089f-4476-94f3-f2edf477a968	e6164b6e-c966-4b3e-b898-f21019b6e7b6	\N	\N	\N	\N	\N	\N
be1e3036-089f-4476-94f3-f2edf477a968	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	\N	\N	\N	\N	\N	\N
be1e3036-089f-4476-94f3-f2edf477a968	4fabb643-b011-4861-8025-9fb255d0ef3e	\N	\N	\N	\N	\N	\N
be1e3036-089f-4476-94f3-f2edf477a968	47c0c63f-379a-458a-9324-0795de6b5eda	\N	\N	\N	\N	\N	\N
be1e3036-089f-4476-94f3-f2edf477a968	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	\N	\N	\N	\N	\N	\N
be1e3036-089f-4476-94f3-f2edf477a968	62924c20-3883-466f-8f35-3994f9610a07	\N	\N	\N	\N	\N	\N
be1e3036-089f-4476-94f3-f2edf477a968	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	36.000	2026-12-17 12:18:27.66+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	36.000	0.000	0
be1e3036-089f-4476-94f3-f2edf477a968	6593d793-3b89-4783-96ad-061a875073f7	5.000	2026-12-17 12:17:33.543+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	5.000	0.000	0
be1e3036-089f-4476-94f3-f2edf477a968	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	0.000	2026-12-17 12:17:53.249+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	-1.000	1.000	10395
\.


--
-- Data for Name: stock_counts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.stock_counts (id, number, location_id, status, note, created_by_id, created_at, updated_at, posted_at, posted_by_id, cancelled_at, cancelled_by_id) FROM stdin;
a72d12c9-b2a0-4341-99cf-088f06744213	1	2c4ea051-0eab-4189-891e-0ce4326326bb	POSTED	E2E count	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:23:22.961+05:30	2026-12-17 11:23:27.941+05:30	2026-12-17 11:23:27.939+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N
c24834a0-c0a6-47e0-b136-feedaca36a50	2	e1774a18-9527-4061-af9f-3b85bb0f0529	POSTED	E2E count	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 11:23:23.06+05:30	2026-12-17 11:23:27.951+05:30	2026-12-17 11:23:27.949+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N
61d4cd62-3ed9-4929-aa13-e2726a6c5c84	3	2c4ea051-0eab-4189-891e-0ce4326326bb	POSTED	E2E count	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:24:36.893+05:30	2026-12-17 11:24:39.507+05:30	2026-12-17 11:24:39.505+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N
db485117-57e4-4277-bbd8-c943f598a5b0	4	e1774a18-9527-4061-af9f-3b85bb0f0529	POSTED	E2E count	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 11:24:37.076+05:30	2026-12-17 11:24:40.557+05:30	2026-12-17 11:24:40.555+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N
c39a785f-2726-431d-885b-e5e7d7921060	5	2c4ea051-0eab-4189-891e-0ce4326326bb	CANCELLED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:24:47.803+05:30	2026-12-17 11:24:50.741+05:30	\N	\N	2026-12-17 11:24:50.74+05:30	560149fc-7114-4c5c-80ae-c686b0891c84
6ebff5db-8d10-47d2-887d-45800e464c8a	6	2c4ea051-0eab-4189-891e-0ce4326326bb	CANCELLED	Screenshot check	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:25:25.954+05:30	2026-12-17 11:26:41.956+05:30	\N	\N	2026-12-17 11:26:41.955+05:30	560149fc-7114-4c5c-80ae-c686b0891c84
82c73bc6-8d9b-4556-8def-39dafbe104b3	7	2c4ea051-0eab-4189-891e-0ce4326326bb	CANCELLED	Screenshot check	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:26:42.982+05:30	2026-12-17 11:26:46.796+05:30	\N	\N	2026-12-17 11:26:46.795+05:30	560149fc-7114-4c5c-80ae-c686b0891c84
d7073f6e-8dd4-4800-8bb0-66f3763a50d6	8	2c4ea051-0eab-4189-891e-0ce4326326bb	POSTED	E2E count	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:27:57.593+05:30	2026-12-17 11:28:01.59+05:30	2026-12-17 11:28:01.588+05:30	560149fc-7114-4c5c-80ae-c686b0891c84	\N	\N
e677907a-3f83-49bc-b820-a7626d7cef40	9	e1774a18-9527-4061-af9f-3b85bb0f0529	POSTED	E2E count	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 11:27:58.125+05:30	2026-12-17 11:28:02.719+05:30	2026-12-17 11:28:02.718+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N
69de0683-6593-4cf9-9912-6097dd68b4d8	10	2c4ea051-0eab-4189-891e-0ce4326326bb	CANCELLED	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:28:08.644+05:30	2026-12-17 11:28:11.544+05:30	\N	\N	2026-12-17 11:28:11.542+05:30	560149fc-7114-4c5c-80ae-c686b0891c84
65c0fe93-9f70-457d-bd08-d19e69d32c7b	11	e1774a18-9527-4061-af9f-3b85bb0f0529	POSTED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 11:49:07.706+05:30	2026-12-17 11:49:47.812+05:30	2026-12-17 11:49:47.811+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N
be1e3036-089f-4476-94f3-f2edf477a968	12	2c4ea051-0eab-4189-891e-0ce4326326bb	POSTED	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 12:16:33.436+05:30	2026-12-17 12:20:23.309+05:30	2026-12-17 12:20:23.308+05:30	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	\N	\N
\.


--
-- Data for Name: stock_movements; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.stock_movements (id, location_id, item_id, type, quantity, value_cents, reason, note, job_id, created_by_id, created_at, count_id, transfer_id) FROM stdin;
a633f3d9-3ff8-4fb6-a4e3-1cc70f747fab	2c4ea051-0eab-4189-891e-0ce4326326bb	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	ADJUSTMENT	3.000	54285	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
e85e1cea-0dd9-4cbe-9968-0dca956032ce	2c4ea051-0eab-4189-891e-0ce4326326bb	ad622377-2c57-4d83-bd9f-50d7aebbc153	ADJUSTMENT	6.000	138270	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
e1cfedc6-8e30-4458-85ce-658ede468c5e	2c4ea051-0eab-4189-891e-0ce4326326bb	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	ADJUSTMENT	2.000	41690	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
716a157f-7942-4a61-b030-48a201cc4a86	2c4ea051-0eab-4189-891e-0ce4326326bb	e6164b6e-c966-4b3e-b898-f21019b6e7b6	ADJUSTMENT	5.000	68475	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
e5893408-72bd-4bfd-bcdb-83d876004c0e	2c4ea051-0eab-4189-891e-0ce4326326bb	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	ADJUSTMENT	8.000	131560	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
3d168602-5a0c-4fa2-a4de-6236fa01f60a	2c4ea051-0eab-4189-891e-0ce4326326bb	4fabb643-b011-4861-8025-9fb255d0ef3e	ADJUSTMENT	8.000	329560	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
8f27d83d-6116-4b9f-8c51-979b79904b2a	2c4ea051-0eab-4189-891e-0ce4326326bb	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	ADJUSTMENT	2.000	20790	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
1e7bfce2-9fd6-4aab-aafe-3cce95f8ea56	2c4ea051-0eab-4189-891e-0ce4326326bb	6593d793-3b89-4783-96ad-061a875073f7	ADJUSTMENT	5.000	109725	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
48b8f557-80d9-4a6f-a1b3-3b153a2b2332	2c4ea051-0eab-4189-891e-0ce4326326bb	47c0c63f-379a-458a-9324-0795de6b5eda	ADJUSTMENT	38.000	94050	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
3ff38792-0bd5-46fc-9007-43b9f74162b7	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	ADJUSTMENT	26.000	50050	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
874617e0-297c-49d5-bd7c-b11991f86297	2c4ea051-0eab-4189-891e-0ce4326326bb	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	ADJUSTMENT	36.000	23760	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
0f1dc421-db71-4987-a1d5-dc7c6a576d5e	2c4ea051-0eab-4189-891e-0ce4326326bb	62924c20-3883-466f-8f35-3994f9610a07	ADJUSTMENT	19.000	18810	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
f7461f32-6f9f-4285-b27f-efabf4e4a5c7	e1774a18-9527-4061-af9f-3b85bb0f0529	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	ADJUSTMENT	7.000	126665	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
55fab4f5-af33-4451-99ce-3171c374b868	e1774a18-9527-4061-af9f-3b85bb0f0529	ad622377-2c57-4d83-bd9f-50d7aebbc153	ADJUSTMENT	6.000	138270	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
50c6a924-4271-41bf-b504-e385bf7c3936	e1774a18-9527-4061-af9f-3b85bb0f0529	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	ADJUSTMENT	7.000	145915	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
d505b707-9ceb-4054-92ae-fec41a1ab224	e1774a18-9527-4061-af9f-3b85bb0f0529	e6164b6e-c966-4b3e-b898-f21019b6e7b6	ADJUSTMENT	2.000	27390	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
f3d4624e-05ca-4127-9c48-67f613710616	e1774a18-9527-4061-af9f-3b85bb0f0529	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	ADJUSTMENT	6.000	98670	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
3d500ab9-1215-4d95-880a-0604807283dd	e1774a18-9527-4061-af9f-3b85bb0f0529	4fabb643-b011-4861-8025-9fb255d0ef3e	ADJUSTMENT	7.000	288365	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
5cfaa91f-1cb4-40b8-8f25-bbab3f8211f6	e1774a18-9527-4061-af9f-3b85bb0f0529	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	ADJUSTMENT	2.000	20790	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
a11bc2ba-4a2c-4b18-9cb1-080ae6e31c2c	e1774a18-9527-4061-af9f-3b85bb0f0529	6593d793-3b89-4783-96ad-061a875073f7	ADJUSTMENT	7.000	153615	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
b7bfdb9d-ae6c-41c5-9a26-77d1efd872df	e1774a18-9527-4061-af9f-3b85bb0f0529	47c0c63f-379a-458a-9324-0795de6b5eda	ADJUSTMENT	28.000	69300	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
c5d0399c-9065-469f-b809-5e03b12de03d	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	ADJUSTMENT	40.000	77000	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
3381b780-d2d5-4416-a5e2-29a2d7a68c99	e1774a18-9527-4061-af9f-3b85bb0f0529	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	ADJUSTMENT	21.000	13860	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
dd62e9cb-4dfb-4ab8-bbbe-0180f5139536	e1774a18-9527-4061-af9f-3b85bb0f0529	62924c20-3883-466f-8f35-3994f9610a07	ADJUSTMENT	16.000	15840	OPENING	Opening count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-17 16:04:31.4+05:30	\N	\N
fc1a912b-2190-456e-a101-fd042c5e2088	e1774a18-9527-4061-af9f-3b85bb0f0529	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	JOB	-1.000	-10395	\N	Job #1	89b3a26d-8e4e-4ed4-992f-96e690f6e26f	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-18 23:30:00+05:30	\N	\N
046887bc-eb16-4162-a459-7ee6123d5538	2c4ea051-0eab-4189-891e-0ce4326326bb	e6164b6e-c966-4b3e-b898-f21019b6e7b6	JOB	-1.000	-13695	\N	Job #2	62799683-0b95-4d2d-8b84-a9251f93da1a	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-19 04:00:00+05:30	\N	\N
19be99c5-aa53-4835-8788-c195eff7d1a7	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #2	62799683-0b95-4d2d-8b84-a9251f93da1a	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-19 04:00:00+05:30	\N	\N
b28fbbd2-c350-488c-ac4b-16352e680b17	2c4ea051-0eab-4189-891e-0ce4326326bb	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	JOB	-1.000	-10395	\N	Job #3	4357044d-576b-4198-9df9-d0bef1164f14	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-24 00:30:00+05:30	\N	\N
b5dac65b-c8f4-46d2-8467-2e67ccccf9ab	2c4ea051-0eab-4189-891e-0ce4326326bb	4fabb643-b011-4861-8025-9fb255d0ef3e	JOB	-1.000	-41195	\N	Job #5	eda2ad2a-563c-4e3c-81de-7178f051adf7	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-25 02:30:00+05:30	\N	\N
91262ece-ce91-4dd1-a8e4-a8604cd50a3f	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #5	eda2ad2a-563c-4e3c-81de-7178f051adf7	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-25 02:30:00+05:30	\N	\N
99c023c8-e85b-437f-a45f-ecef351bc160	2c4ea051-0eab-4189-891e-0ce4326326bb	ad622377-2c57-4d83-bd9f-50d7aebbc153	JOB	-1.000	-23045	\N	Job #7	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-28 22:30:00+05:30	\N	\N
84178c54-9fed-4f74-98ef-143d5376842b	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #7	b73f7d16-6e4c-43b2-b6d1-43c1f255e0e3	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-28 22:30:00+05:30	\N	\N
0aa0446c-9594-4048-ad68-acf73df99be6	2c4ea051-0eab-4189-891e-0ce4326326bb	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	JOB	-1.000	-16445	\N	Job #8	ce8ebe6c-e1c0-432b-965a-12759856e6a7	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-28 21:30:00+05:30	\N	\N
c2f1a435-c8cc-444f-8977-638c50441a51	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #8	ce8ebe6c-e1c0-432b-965a-12759856e6a7	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-09-28 21:30:00+05:30	\N	\N
b3cb6e53-4151-49eb-b6cd-a9b2251c56bb	2c4ea051-0eab-4189-891e-0ce4326326bb	e6164b6e-c966-4b3e-b898-f21019b6e7b6	JOB	-1.000	-13695	\N	Job #9	d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-04 04:30:00+05:30	\N	\N
d112791e-9bfb-4564-a5b5-fcee2ba98952	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #9	d30340db-68e9-4ab5-bf82-f7ab0fa2dfdb	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-04 04:30:00+05:30	\N	\N
3dd31405-26b9-4d97-a742-5c78c0ef628e	2c4ea051-0eab-4189-891e-0ce4326326bb	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	JOB	-1.000	-10395	\N	Job #11	bca9eabf-95ae-446e-b985-bc7bfbd79fdb	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-06 02:00:00+05:30	\N	\N
2657de40-5075-42df-92f3-1b3c34c93c01	2c4ea051-0eab-4189-891e-0ce4326326bb	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	JOB	-1.000	-20845	\N	Job #13	25ffa61a-60a5-476f-b74f-21f03d58d467	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-07 03:30:00+05:30	\N	\N
326611fe-12b7-476f-b6df-86eb24b8c1f5	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #13	25ffa61a-60a5-476f-b74f-21f03d58d467	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-07 03:30:00+05:30	\N	\N
a6e769ae-d889-49b6-9507-345770f787ab	2c4ea051-0eab-4189-891e-0ce4326326bb	e6164b6e-c966-4b3e-b898-f21019b6e7b6	JOB	-1.000	-13695	\N	Job #14	64183b13-5a34-4edb-9400-632f148e4e8b	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-07 23:00:00+05:30	\N	\N
20e7241a-9e42-4e47-b0dc-e00a8f0d9685	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #14	64183b13-5a34-4edb-9400-632f148e4e8b	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-07 23:00:00+05:30	\N	\N
b8a3316c-dce2-4eb3-b597-8a236e6ca161	2c4ea051-0eab-4189-891e-0ce4326326bb	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	JOB	-1.000	-20845	\N	Job #16	8bedc373-5d60-4bd9-abe1-4505c2d0c729	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-10 00:00:00+05:30	\N	\N
5b09e2bc-dae0-4e5c-aeae-7eb9a1f0525e	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #16	8bedc373-5d60-4bd9-abe1-4505c2d0c729	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-10 00:00:00+05:30	\N	\N
dc241fcc-9345-457e-aa79-229c8f12da22	2c4ea051-0eab-4189-891e-0ce4326326bb	e6164b6e-c966-4b3e-b898-f21019b6e7b6	JOB	-1.000	-13695	\N	Job #18	5946509e-f88f-431b-9b40-0752cb627a5d	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-10 21:30:00+05:30	\N	\N
26749ac0-c8c0-4bc4-9804-5ae3d81231c2	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #18	5946509e-f88f-431b-9b40-0752cb627a5d	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-10 21:30:00+05:30	\N	\N
e85a98b4-bf58-4162-bdfb-412d5e3e74d8	e1774a18-9527-4061-af9f-3b85bb0f0529	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	JOB	-1.000	-10395	\N	Job #19	14b650a8-7a35-4a23-8255-9c4e21abf8ac	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-13 03:30:00+05:30	\N	\N
7469be21-c1f8-401c-97fa-7e824bfb1494	2c4ea051-0eab-4189-891e-0ce4326326bb	ad622377-2c57-4d83-bd9f-50d7aebbc153	JOB	-1.000	-23045	\N	Job #22	c05ee3a4-c436-4e3d-9af9-004754f50c6f	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-15 23:30:00+05:30	\N	\N
b971f59d-74ff-4564-8cd4-88bcfeef7e7a	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #22	c05ee3a4-c436-4e3d-9af9-004754f50c6f	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-15 23:30:00+05:30	\N	\N
d91ecfcf-2770-474d-89fd-3153544cc71a	2c4ea051-0eab-4189-891e-0ce4326326bb	ad622377-2c57-4d83-bd9f-50d7aebbc153	JOB	-1.000	-23045	\N	Job #23	7d98a213-e69b-4aaf-beea-ed5a4d003274	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-17 05:00:00+05:30	\N	\N
01d90b5c-688d-4248-b30c-1a1ac21749b4	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #23	7d98a213-e69b-4aaf-beea-ed5a4d003274	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-17 05:00:00+05:30	\N	\N
fbf7bf1f-2a9c-4b3b-82d8-0556a999f713	2c4ea051-0eab-4189-891e-0ce4326326bb	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	JOB	-1.000	-18095	\N	Job #24	94fe133f-d266-4cf2-98cc-264641ca1f36	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-19 22:30:00+05:30	\N	\N
ca91c093-357e-454c-80ad-d977d4f9edaf	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #24	94fe133f-d266-4cf2-98cc-264641ca1f36	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-19 22:30:00+05:30	\N	\N
babc6e60-7dbd-49c0-923d-fb2a861d0b33	e1774a18-9527-4061-af9f-3b85bb0f0529	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	JOB	-1.000	-16445	\N	Job #26	ec340473-8c04-4d15-a597-d4548bfb0052	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-20 00:00:00+05:30	\N	\N
05862f5b-6de2-4083-864e-73e08e5c761c	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #26	ec340473-8c04-4d15-a597-d4548bfb0052	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-20 00:00:00+05:30	\N	\N
6c3dd86e-b3fd-4620-99a8-ffa83ea96fa7	2c4ea051-0eab-4189-891e-0ce4326326bb	4fabb643-b011-4861-8025-9fb255d0ef3e	JOB	-1.000	-41195	\N	Job #28	a2e67927-2e37-4e68-8db9-cbe356df9f49	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-22 22:00:00+05:30	\N	\N
2a8ffd69-f22b-4155-856a-69581be44f40	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #28	a2e67927-2e37-4e68-8db9-cbe356df9f49	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-22 22:00:00+05:30	\N	\N
3749630c-6b66-4fb4-871c-9aede43b8d74	2c4ea051-0eab-4189-891e-0ce4326326bb	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	JOB	-1.000	-20845	\N	Job #29	94f5ae2e-7638-4ecb-8e61-7c114b022526	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-25 00:00:00+05:30	\N	\N
0ea049be-cdc6-4714-843f-f8a70d982f0a	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #29	94f5ae2e-7638-4ecb-8e61-7c114b022526	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-25 00:00:00+05:30	\N	\N
50ef12c7-336d-434b-b170-0997447154c2	2c4ea051-0eab-4189-891e-0ce4326326bb	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	JOB	-1.000	-10395	\N	Job #30	0e07495c-95c7-4177-a25c-ca0a94448d93	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-26 22:30:00+05:30	\N	\N
3621c4dc-8add-4eb6-8b76-f63deb60e1c4	2c4ea051-0eab-4189-891e-0ce4326326bb	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	JOB	-1.000	-20845	\N	Job #31	b97ebd32-b50c-4fc8-803d-e777da3ef176	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-28 03:00:00+05:30	\N	\N
3f6ccd7d-7f77-4426-8bda-85c367b24022	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #31	b97ebd32-b50c-4fc8-803d-e777da3ef176	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-28 03:00:00+05:30	\N	\N
4e68ef08-1986-4877-8ae4-542ce4a21f0f	2c4ea051-0eab-4189-891e-0ce4326326bb	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	JOB	-1.000	-16445	\N	Job #32	7cf68160-111f-47ab-a298-4f9b635b9704	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-29 00:30:00+05:30	\N	\N
7d586d6d-a378-4895-81c5-4d89bc61838f	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #32	7cf68160-111f-47ab-a298-4f9b635b9704	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-10-29 00:30:00+05:30	\N	\N
0fab03c3-89e1-4970-a69a-1d6c0580dfc6	2c4ea051-0eab-4189-891e-0ce4326326bb	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	JOB	-1.000	-20845	\N	Job #33	66408651-cf27-4912-8425-f8f79b94678f	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-01 02:30:00+05:30	\N	\N
ad140839-d756-4ae3-bca3-58d441f77e8b	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #33	66408651-cf27-4912-8425-f8f79b94678f	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-01 02:30:00+05:30	\N	\N
368f4c42-d32b-49a8-bbfa-ac6473502743	2c4ea051-0eab-4189-891e-0ce4326326bb	e6164b6e-c966-4b3e-b898-f21019b6e7b6	JOB	-1.000	-13695	\N	Job #35	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-06 22:30:00+05:30	\N	\N
ca6a68e1-6d9f-4c3f-9265-e8124fba47f4	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #35	dc417d41-eee8-4e32-a3cd-1eaae2a20a8a	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-06 22:30:00+05:30	\N	\N
b101ae74-ecd3-42aa-bf64-4360e7645ad2	e1774a18-9527-4061-af9f-3b85bb0f0529	e6164b6e-c966-4b3e-b898-f21019b6e7b6	JOB	-1.000	-13695	\N	Job #36	f2553322-10c2-4cff-8a37-7211aa0704d8	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-10 05:30:00+05:30	\N	\N
4bbdfee0-ae60-41d1-a79b-b0835c3af2b2	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #36	f2553322-10c2-4cff-8a37-7211aa0704d8	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-10 05:30:00+05:30	\N	\N
bd87aad1-0f77-4caf-a0c6-3130ca7518ae	e1774a18-9527-4061-af9f-3b85bb0f0529	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	JOB	-1.000	-18095	\N	Job #39	8ad70402-b028-4137-b69c-cd44b453af18	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-13 03:00:00+05:30	\N	\N
dd5275dc-0490-49b5-b221-324ba2486a51	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #39	8ad70402-b028-4137-b69c-cd44b453af18	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-13 03:00:00+05:30	\N	\N
a15fdafa-e9b1-40d4-bb90-23c5e12bcbb6	e1774a18-9527-4061-af9f-3b85bb0f0529	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	JOB	-1.000	-16445	\N	Job #40	92ccf081-4696-42da-87c2-11285f19ba8a	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-14 05:30:00+05:30	\N	\N
1c7188d8-1e6d-4326-ac3d-dacd2cbe4854	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #40	92ccf081-4696-42da-87c2-11285f19ba8a	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-14 05:30:00+05:30	\N	\N
45db1ea2-1e65-424c-a1a5-94c4428da082	2c4ea051-0eab-4189-891e-0ce4326326bb	ad622377-2c57-4d83-bd9f-50d7aebbc153	JOB	-1.000	-23045	\N	Job #42	baad50a4-2489-44bd-95ff-c14fbe57324c	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-15 04:30:00+05:30	\N	\N
25f19f9a-85a6-4e66-97cc-d5004d95babc	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #42	baad50a4-2489-44bd-95ff-c14fbe57324c	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-15 04:30:00+05:30	\N	\N
3c139f94-2722-4b4b-8317-fc9b2a4cfbcc	2c4ea051-0eab-4189-891e-0ce4326326bb	ad622377-2c57-4d83-bd9f-50d7aebbc153	JOB	-1.000	-23045	\N	Job #43	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-17 01:00:00+05:30	\N	\N
98e4c600-063b-471c-8276-c5db45d0d01a	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #43	56aaaeb0-24eb-4b28-8503-a1dcf2d9bf14	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-17 01:00:00+05:30	\N	\N
49fcd90e-cfb5-44a9-9a8e-b3b62b1b37a7	2c4ea051-0eab-4189-891e-0ce4326326bb	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	JOB	-1.000	-16445	\N	Job #47	ceb54f52-9d74-4b56-86df-f271be171456	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-24 02:00:00+05:30	\N	\N
b0f8e581-b859-4baa-90c1-e6b5328d6117	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #47	ceb54f52-9d74-4b56-86df-f271be171456	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-24 02:00:00+05:30	\N	\N
e0845efa-3b92-431b-be7b-636a1f4fd7e0	e1774a18-9527-4061-af9f-3b85bb0f0529	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	JOB	-1.000	-18095	\N	Job #48	e2edae23-6168-486d-b86f-8e4cdaa02d9d	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-25 03:00:00+05:30	\N	\N
5a03f46e-00fc-41a4-96ff-f4eda16da936	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #48	e2edae23-6168-486d-b86f-8e4cdaa02d9d	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-25 03:00:00+05:30	\N	\N
f32032ad-5e4b-4eac-ba1f-c487ffe2f774	e1774a18-9527-4061-af9f-3b85bb0f0529	e6164b6e-c966-4b3e-b898-f21019b6e7b6	JOB	-1.000	-13695	\N	Job #50	25446034-bdf6-4173-83e5-98e451b64a7f	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-26 03:00:00+05:30	\N	\N
2d7d39f4-1dab-444a-aa31-b20da8871277	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #50	25446034-bdf6-4173-83e5-98e451b64a7f	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-26 03:00:00+05:30	\N	\N
c20c63be-ef85-4dcd-8524-a0a908ab4bd8	2c4ea051-0eab-4189-891e-0ce4326326bb	4fabb643-b011-4861-8025-9fb255d0ef3e	JOB	-1.000	-41195	\N	Job #51	ef8a7e30-d091-4085-ac60-61272eb1d44e	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-26 04:00:00+05:30	\N	\N
a23a6cf3-ba5a-4619-9657-f65de898a3cc	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #51	ef8a7e30-d091-4085-ac60-61272eb1d44e	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-26 04:00:00+05:30	\N	\N
04508f28-9d51-4013-8685-de1229ac9417	e1774a18-9527-4061-af9f-3b85bb0f0529	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	JOB	-1.000	-16445	\N	Job #52	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-27 06:00:00+05:30	\N	\N
f26ed8b4-79a1-4223-82cf-5e169a9d6f29	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #52	8ed6facb-a1d6-4883-8260-49fa3a7c6c34	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-27 06:00:00+05:30	\N	\N
879a5e97-adda-4797-8a6f-7b59ce5915f7	2c4ea051-0eab-4189-891e-0ce4326326bb	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	JOB	-1.000	-16445	\N	Job #54	1794279f-2dba-4027-84ed-3e753a936d0e	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-28 05:30:00+05:30	\N	\N
3ff9bfb8-6b99-4d1c-b0d3-04ccf695daf8	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #54	1794279f-2dba-4027-84ed-3e753a936d0e	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-28 05:30:00+05:30	\N	\N
0a72d7f1-1a53-4c07-bdac-426a0d3a4cc6	2c4ea051-0eab-4189-891e-0ce4326326bb	ad622377-2c57-4d83-bd9f-50d7aebbc153	JOB	-1.000	-23045	\N	Job #56	69eacfb1-0ef1-4e24-8eed-645cdcc0696f	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-29 01:00:00+05:30	\N	\N
52d466a4-2f5d-441c-8b81-95774a31e6ef	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #56	69eacfb1-0ef1-4e24-8eed-645cdcc0696f	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-29 01:00:00+05:30	\N	\N
fbff8818-505e-49aa-bb24-64efaf63386b	e1774a18-9527-4061-af9f-3b85bb0f0529	4fabb643-b011-4861-8025-9fb255d0ef3e	JOB	-1.000	-41195	\N	Job #58	e62845a0-5327-4aa8-b1cb-91aa65a11dd8	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 02:00:00+05:30	\N	\N
d2273cdd-3496-49ca-b51d-98a6ada8fa9d	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #58	e62845a0-5327-4aa8-b1cb-91aa65a11dd8	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 02:00:00+05:30	\N	\N
ab46ea90-6b17-48cd-b5d9-e5f702ac1275	e1774a18-9527-4061-af9f-3b85bb0f0529	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	JOB	-1.000	-20845	\N	Job #59	a847dec3-7e0c-49de-80c3-453e1429c004	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 22:30:00+05:30	\N	\N
e8740d2c-699e-41b3-b7a2-7ec9cff09046	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #59	a847dec3-7e0c-49de-80c3-453e1429c004	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 22:30:00+05:30	\N	\N
98e47fd3-66c6-4611-a505-1e8b11c1f4b3	2c4ea051-0eab-4189-891e-0ce4326326bb	ad622377-2c57-4d83-bd9f-50d7aebbc153	JOB	-1.000	-23045	\N	Job #60	54b95399-d201-466c-aae3-2f2584a99f5d	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 23:00:00+05:30	\N	\N
bf52d3e3-e127-4f87-8eaa-04c5e729421d	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #60	54b95399-d201-466c-aae3-2f2584a99f5d	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 23:00:00+05:30	\N	\N
e53009a0-39e5-45b3-98f6-705cd18d406b	e1774a18-9527-4061-af9f-3b85bb0f0529	ad622377-2c57-4d83-bd9f-50d7aebbc153	JOB	-1.000	-23045	\N	Job #61	fd1b7b8d-a483-4886-b59c-65352d75779d	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 22:30:00+05:30	\N	\N
e35bf29f-a56a-486c-aa29-c0a61e420fa5	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #61	fd1b7b8d-a483-4886-b59c-65352d75779d	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 22:30:00+05:30	\N	\N
7f99d3d5-f44f-4ac4-bf96-010b227693b8	2c4ea051-0eab-4189-891e-0ce4326326bb	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	JOB	-1.000	-18095	\N	Job #62	42dce331-6e1a-4e03-89f4-244016474732	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 05:00:00+05:30	\N	\N
f3f90a01-6805-40fe-924e-672ff45adf2d	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #62	42dce331-6e1a-4e03-89f4-244016474732	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 05:00:00+05:30	\N	\N
8709f462-8fc4-41dc-b7dc-3d794f07741e	e1774a18-9527-4061-af9f-3b85bb0f0529	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	JOB	-1.000	-20845	\N	Job #63	6c1676bc-d707-42b3-8889-89a00294ee3a	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 04:00:00+05:30	\N	\N
70042b59-5b86-489e-8b33-9fe353a1de40	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #63	6c1676bc-d707-42b3-8889-89a00294ee3a	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 04:00:00+05:30	\N	\N
fc4124df-8538-408c-bac4-d2954629bc9a	e1774a18-9527-4061-af9f-3b85bb0f0529	4fabb643-b011-4861-8025-9fb255d0ef3e	JOB	-1.000	-41195	\N	Job #66	dc11a5ef-8e00-4c15-a392-a690132670c1	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 06:00:00+05:30	\N	\N
17e7316b-b2cc-41f1-b4c0-af3bd611e2e6	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #66	dc11a5ef-8e00-4c15-a392-a690132670c1	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-01 06:00:00+05:30	\N	\N
1504ad4c-2d4b-4a08-9836-eb4588f06540	e1774a18-9527-4061-af9f-3b85bb0f0529	4fabb643-b011-4861-8025-9fb255d0ef3e	JOB	-1.000	-41195	\N	Job #68	641e91e8-62b6-4218-96e9-8d14ada5c157	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-02 06:00:00+05:30	\N	\N
ed32da10-26e1-45c3-9aad-67caadc916d8	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #68	641e91e8-62b6-4218-96e9-8d14ada5c157	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-02 06:00:00+05:30	\N	\N
1abe9962-30e4-4b01-9862-e6a6f0329c00	2c4ea051-0eab-4189-891e-0ce4326326bb	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	JOB	-1.000	-18095	\N	Job #69	69c68664-5fe2-4777-9e39-8be5a779b618	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-03 02:00:00+05:30	\N	\N
e7d26407-d606-4352-ad66-5d4fdf947e97	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #69	69c68664-5fe2-4777-9e39-8be5a779b618	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-03 02:00:00+05:30	\N	\N
d6c0bb29-3beb-49bb-8396-bf98f7e3fb1f	2c4ea051-0eab-4189-891e-0ce4326326bb	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	JOB	-1.000	-20845	\N	Job #53	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-27 04:30:00+05:30	\N	\N
21eebc59-a4f5-4cf0-8446-a679d74f5c50	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #53	718ca6f1-6ecd-42a5-90e1-7b5c8531fb17	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-27 04:30:00+05:30	\N	\N
aee2f33d-a943-4c77-b1da-7b0eb07dfcae	2c4ea051-0eab-4189-891e-0ce4326326bb	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	JOB	-1.000	-16445	\N	Job #65	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 22:30:00+05:30	\N	\N
36296482-4ef1-4ad8-8260-2c01ba7b639f	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #65	a9dfa399-e4c3-478c-bbae-2e6a73aaa66c	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-11-30 22:30:00+05:30	\N	\N
866fc272-0c16-4aa9-97b4-1ab0d2834abe	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	ADJUSTMENT	2.000	3850	RECEIVED	E2E delivery	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:05:21.493+05:30	\N	\N
28a991bc-5ebb-4d3d-bbff-b0d5014c84f1	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	ADJUSTMENT	2.000	3850	RECEIVED	E2E delivery	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:05:21.778+05:30	\N	\N
ef9db5d9-4ada-47a2-9a5e-8ee8ab4dfeb0	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	ADJUSTMENT	-2.000	-3850	DAMAGED	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:05:22.077+05:30	\N	\N
fed31fdf-d534-48cc-9ac5-36d1131453d0	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	ADJUSTMENT	2.000	3850	RECEIVED	E2E delivery	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:05:42.628+05:30	\N	\N
f31d6b70-3dcb-432a-9cbf-d3a3c83c069c	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	ADJUSTMENT	2.000	3850	RECEIVED	E2E delivery	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:05:42.64+05:30	\N	\N
895642d7-c1d8-4845-93d9-7d5338ef0903	2c4ea051-0eab-4189-891e-0ce4326326bb	62924c20-3883-466f-8f35-3994f9610a07	ADJUSTMENT	2.000	3850	RECEIVED	E2E delivery	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:07:06.932+05:30	\N	\N
2a57788a-0e5e-4beb-a38d-62d58773e4ad	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	ADJUSTMENT	2.000	3850	RECEIVED	E2E delivery	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:07:07.077+05:30	\N	\N
19edb714-79d9-4e40-b6a9-df1096ac59c6	2c4ea051-0eab-4189-891e-0ce4326326bb	62924c20-3883-466f-8f35-3994f9610a07	ADJUSTMENT	-2.000	-2158	DAMAGED	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:07:07.439+05:30	\N	\N
29e84b1c-6370-4656-a768-ad101e5cc876	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	ADJUSTMENT	-2.000	-3850	DAMAGED	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-16 16:07:07.65+05:30	\N	\N
27e12045-ab2c-4d98-8322-f4e7f9e6d2e7	e1774a18-9527-4061-af9f-3b85bb0f0529	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	ADJUSTMENT	10.000	185000	RECEIVED	\N	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-16 18:41:57.346+05:30	\N	\N
4afe2ffa-d4fb-4ee1-9479-192600128749	2c4ea051-0eab-4189-891e-0ce4326326bb	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	COUNT	1.000	660	\N	Count #1	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:23:27.912+05:30	a72d12c9-b2a0-4341-99cf-088f06744213	\N
dc1c5ad9-d62b-48ab-a9cf-b1427f59ae61	e1774a18-9527-4061-af9f-3b85bb0f0529	47c0c63f-379a-458a-9324-0795de6b5eda	COUNT	1.000	2475	\N	Count #2	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 11:23:27.944+05:30	c24834a0-c0a6-47e0-b136-feedaca36a50	\N
15bf20a1-2b84-41da-92fa-adca87fdb3bc	2c4ea051-0eab-4189-891e-0ce4326326bb	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	COUNT	1.000	660	\N	Count #3	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:24:39.499+05:30	61d4cd62-3ed9-4929-aa13-e2726a6c5c84	\N
5d24fb8c-76a1-45af-a08f-63e6b269ec57	e1774a18-9527-4061-af9f-3b85bb0f0529	47c0c63f-379a-458a-9324-0795de6b5eda	COUNT	1.000	2475	\N	Count #4	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 11:24:40.549+05:30	db485117-57e4-4277-bbd8-c943f598a5b0	\N
730ae950-a49c-474c-9aee-b8674db5afa8	e1774a18-9527-4061-af9f-3b85bb0f0529	47c0c63f-379a-458a-9324-0795de6b5eda	ADJUSTMENT	-1.000	-2475	CORRECTION	Undo E2E count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 11:24:44.513+05:30	\N	\N
b8b8fe13-f780-4144-b3de-0a41958bcbde	2c4ea051-0eab-4189-891e-0ce4326326bb	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	ADJUSTMENT	-1.000	-660	CORRECTION	Undo E2E count	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:24:45.022+05:30	\N	\N
11ec01ff-12ca-4d1d-8b83-aba449a71d7b	2c4ea051-0eab-4189-891e-0ce4326326bb	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	ADJUSTMENT	-1.000	-660	CORRECTION	Undo E2E count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 11:25:12.776+05:30	\N	\N
4a6a62e2-2ee1-4c57-9106-2951d19694b8	e1774a18-9527-4061-af9f-3b85bb0f0529	47c0c63f-379a-458a-9324-0795de6b5eda	ADJUSTMENT	-1.000	-2475	CORRECTION	Undo E2E count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 11:25:12.842+05:30	\N	\N
adc989c1-8855-4239-aec6-62e8480564c8	2c4ea051-0eab-4189-891e-0ce4326326bb	62924c20-3883-466f-8f35-3994f9610a07	ADJUSTMENT	2.000	3850	RECEIVED	E2E delivery	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:27:56.944+05:30	\N	\N
1c8fac77-4561-4c87-aef2-818e99b94847	2c4ea051-0eab-4189-891e-0ce4326326bb	62924c20-3883-466f-8f35-3994f9610a07	ADJUSTMENT	-2.000	-2319	DAMAGED	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:27:57.375+05:30	\N	\N
d850ef6e-281e-4f82-ab37-3d27700128fc	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	ADJUSTMENT	2.000	3850	RECEIVED	E2E delivery	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:27:57.949+05:30	\N	\N
36d208d0-f54a-427d-b90a-1e8e1c087f7c	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	ADJUSTMENT	-2.000	-3850	DAMAGED	\N	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:27:58.756+05:30	\N	\N
df1fe9ef-801a-423f-a89d-2819bcc4766a	2c4ea051-0eab-4189-891e-0ce4326326bb	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	COUNT	1.000	660	\N	Count #8	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:28:01.581+05:30	d7073f6e-8dd4-4800-8bb0-66f3763a50d6	\N
6239f2f1-d5a5-4d36-a8c4-ea5062a35a6c	e1774a18-9527-4061-af9f-3b85bb0f0529	47c0c63f-379a-458a-9324-0795de6b5eda	COUNT	1.000	2475	\N	Count #9	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 11:28:02.713+05:30	e677907a-3f83-49bc-b820-a7626d7cef40	\N
f450881b-fe7c-4f5c-89d5-40442b1dd245	2c4ea051-0eab-4189-891e-0ce4326326bb	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	ADJUSTMENT	-1.000	-660	CORRECTION	Undo E2E count	\N	560149fc-7114-4c5c-80ae-c686b0891c84	2026-12-17 11:28:06.079+05:30	\N	\N
81f8182a-be04-49c7-8ed8-2d41fa5e2c52	e1774a18-9527-4061-af9f-3b85bb0f0529	47c0c63f-379a-458a-9324-0795de6b5eda	ADJUSTMENT	-1.000	-2475	CORRECTION	Undo E2E count	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 11:28:06.421+05:30	\N	\N
28deaf3c-f732-4b0f-a011-0a51526363d4	e1774a18-9527-4061-af9f-3b85bb0f0529	6593d793-3b89-4783-96ad-061a875073f7	COUNT	-6.000	-131670	\N	Count #11	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 11:49:47.81+05:30	65c0fe93-9f70-457d-bd08-d19e69d32c7b	\N
5e1b5841-a3d4-4715-9b6f-97c482c69b2b	2c4ea051-0eab-4189-891e-0ce4326326bb	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	COUNT	1.000	10395	\N	Count #12	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 12:20:23.307+05:30	be1e3036-089f-4476-94f3-f2edf477a968	\N
083262b2-a165-4a7c-ab95-27c1af6c54e2	2c4ea051-0eab-4189-891e-0ce4326326bb	4fabb643-b011-4861-8025-9fb255d0ef3e	TRANSFER	-1.000	-41195	\N	Transfer #1	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 13:20:07.324+05:30	\N	0d991533-d3b6-4785-bb0d-357ad8b81ac4
57728651-cd06-48ab-bd6b-7773ebceecd8	e1774a18-9527-4061-af9f-3b85bb0f0529	4fabb643-b011-4861-8025-9fb255d0ef3e	TRANSFER	1.000	41195	\N	Transfer #1	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 13:20:07.333+05:30	\N	0d991533-d3b6-4785-bb0d-357ad8b81ac4
36fcf9e5-6def-4f1b-a80d-120c251bf6ae	2c4ea051-0eab-4189-891e-0ce4326326bb	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	TRANSFER	-1.000	-16445	\N	Transfer #2	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 13:20:07.357+05:30	\N	73b9c2fc-dd1d-4568-bfbb-3d6c8c01c5a6
f5fd9295-5361-4384-9be1-91e283685365	e1774a18-9527-4061-af9f-3b85bb0f0529	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	TRANSFER	1.000	16445	\N	Transfer #2	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 13:20:07.366+05:30	\N	73b9c2fc-dd1d-4568-bfbb-3d6c8c01c5a6
4f0f7057-b789-4c27-9be5-fb6e6743802d	e1774a18-9527-4061-af9f-3b85bb0f0529	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	TRANSFER	-1.000	-16445	\N	Transfer #3	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 13:20:12.803+05:30	\N	942ca35e-eb3b-46a0-889d-bee9fc247eae
b4a0ca3c-f805-4c30-b95a-15631f41bff8	2c4ea051-0eab-4189-891e-0ce4326326bb	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	TRANSFER	1.000	16445	\N	Transfer #3	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 13:20:12.806+05:30	\N	942ca35e-eb3b-46a0-889d-bee9fc247eae
e5e53416-041f-4a05-8873-93666dccc04f	e1774a18-9527-4061-af9f-3b85bb0f0529	4fabb643-b011-4861-8025-9fb255d0ef3e	TRANSFER	-1.000	-41195	\N	Transfer #4	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 13:20:12.818+05:30	\N	767f9826-bc1b-4fec-a8b8-6860c594f57c
9d722851-c798-4cff-8d78-bdd8c6cab7d3	2c4ea051-0eab-4189-891e-0ce4326326bb	4fabb643-b011-4861-8025-9fb255d0ef3e	TRANSFER	1.000	41195	\N	Transfer #4	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 13:20:12.821+05:30	\N	767f9826-bc1b-4fec-a8b8-6860c594f57c
c239680b-ad5b-4db1-8e10-c18b2bc2dacc	2c4ea051-0eab-4189-891e-0ce4326326bb	e6164b6e-c966-4b3e-b898-f21019b6e7b6	ADJUSTMENT	4.000	66000	RECEIVED	Supplier delivery	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:25.543+05:30	\N	\N
65a1015b-0830-4086-80f4-a74cda6c4ffb	2c4ea051-0eab-4189-891e-0ce4326326bb	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	ADJUSTMENT	3.000	58500	RECEIVED	Supplier delivery	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:25.598+05:30	\N	\N
6f2dc00a-dba5-4cf0-869c-eafc9af5bd67	2c4ea051-0eab-4189-891e-0ce4326326bb	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	ADJUSTMENT	4.000	44000	RECEIVED	Supplier delivery	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:25.624+05:30	\N	\N
a51e7a56-fc17-4206-bc6a-cd97179bb118	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	ADJUSTMENT	12.000	23100	RECEIVED	Supplier delivery	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:25.661+05:30	\N	\N
dc39bccf-2bc4-4038-906b-5db39802fced	e1774a18-9527-4061-af9f-3b85bb0f0529	e6164b6e-c966-4b3e-b898-f21019b6e7b6	ADJUSTMENT	4.000	66000	RECEIVED	Supplier delivery	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:25.691+05:30	\N	\N
60871854-0714-43af-91a0-77e94276d7eb	e1774a18-9527-4061-af9f-3b85bb0f0529	6593d793-3b89-4783-96ad-061a875073f7	ADJUSTMENT	3.000	65835	RECEIVED	Supplier delivery	\N	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:25.711+05:30	\N	\N
13c9c974-3f9c-4daf-b44b-744c8f6259e1	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #113	29f92bbf-fd8f-45bf-9b60-671d4190d48e	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.124+05:30	\N	\N
e0765f81-f7bd-47b9-8bb9-2a99e0a06147	2c4ea051-0eab-4189-891e-0ce4326326bb	47c0c63f-379a-458a-9324-0795de6b5eda	JOB	-1.000	-2475	\N	Job #113	29f92bbf-fd8f-45bf-9b60-671d4190d48e	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.127+05:30	\N	\N
5127cbbf-4853-44b2-8253-a87a71793798	2c4ea051-0eab-4189-891e-0ce4326326bb	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	JOB	-1.000	-16445	\N	Job #113	29f92bbf-fd8f-45bf-9b60-671d4190d48e	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.13+05:30	\N	\N
ce03d1f5-cef3-4e9e-8cab-86611b215943	2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #114	6457487b-ce3b-404f-b467-4b11286cdf3f	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.278+05:30	\N	\N
e81990f3-bc9b-449f-b642-ce87334585f1	2c4ea051-0eab-4189-891e-0ce4326326bb	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	JOB	-1.000	-19500	\N	Job #114	6457487b-ce3b-404f-b467-4b11286cdf3f	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.28+05:30	\N	\N
33defa32-06b0-4c6c-a7e2-8dda8b5858e4	2c4ea051-0eab-4189-891e-0ce4326326bb	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	JOB	-1.000	-11000	\N	Job #116	6fb0cbb3-6274-4364-9fcc-b8115eba6ee4	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.5+05:30	\N	\N
bddfe146-9f4b-4100-9014-b20555168cc2	e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	JOB	-1.000	-1925	\N	Job #117	7c53f8ba-07a4-494e-898f-f43c00e02ad9	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.6+05:30	\N	\N
01565a36-100f-477e-ad56-22a2b1fe9fff	e1774a18-9527-4061-af9f-3b85bb0f0529	e6164b6e-c966-4b3e-b898-f21019b6e7b6	JOB	-1.000	-16500	\N	Job #117	7c53f8ba-07a4-494e-898f-f43c00e02ad9	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.601+05:30	\N	\N
314d6f08-2132-4391-bea7-648a77b4b61d	e1774a18-9527-4061-af9f-3b85bb0f0529	6593d793-3b89-4783-96ad-061a875073f7	JOB	-1.000	-21945	\N	Job #118	4bf19422-e396-49fc-9298-55e9fe1c40c8	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-18 12:47:26.73+05:30	\N	\N
\.


--
-- Data for Name: stock_settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.stock_settings (location_id, item_id, min_quantity, updated_at) FROM stdin;
2c4ea051-0eab-4189-891e-0ce4326326bb	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	2.000	2026-12-16 16:04:31.422+05:30
2c4ea051-0eab-4189-891e-0ce4326326bb	ad622377-2c57-4d83-bd9f-50d7aebbc153	2.000	2026-12-16 16:04:31.433+05:30
2c4ea051-0eab-4189-891e-0ce4326326bb	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	2.000	2026-12-16 16:04:31.436+05:30
2c4ea051-0eab-4189-891e-0ce4326326bb	e6164b6e-c966-4b3e-b898-f21019b6e7b6	2.000	2026-12-16 16:04:31.439+05:30
2c4ea051-0eab-4189-891e-0ce4326326bb	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	2.000	2026-12-16 16:04:31.441+05:30
2c4ea051-0eab-4189-891e-0ce4326326bb	4fabb643-b011-4861-8025-9fb255d0ef3e	2.000	2026-12-16 16:04:31.444+05:30
2c4ea051-0eab-4189-891e-0ce4326326bb	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	2.000	2026-12-16 16:04:31.446+05:30
2c4ea051-0eab-4189-891e-0ce4326326bb	6593d793-3b89-4783-96ad-061a875073f7	2.000	2026-12-16 16:04:31.449+05:30
2c4ea051-0eab-4189-891e-0ce4326326bb	47c0c63f-379a-458a-9324-0795de6b5eda	10.000	2026-12-16 16:04:31.451+05:30
2c4ea051-0eab-4189-891e-0ce4326326bb	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	10.000	2026-12-16 16:04:31.453+05:30
2c4ea051-0eab-4189-891e-0ce4326326bb	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	10.000	2026-12-16 16:04:31.455+05:30
2c4ea051-0eab-4189-891e-0ce4326326bb	62924c20-3883-466f-8f35-3994f9610a07	10.000	2026-12-16 16:04:31.457+05:30
e1774a18-9527-4061-af9f-3b85bb0f0529	21b01e72-7aa3-4139-a3c3-77fc01c2b29f	2.000	2026-12-16 16:04:31.459+05:30
e1774a18-9527-4061-af9f-3b85bb0f0529	ad622377-2c57-4d83-bd9f-50d7aebbc153	2.000	2026-12-16 16:04:31.461+05:30
e1774a18-9527-4061-af9f-3b85bb0f0529	a586a5c6-24bd-4ea2-bb44-25c6ded3b36f	2.000	2026-12-16 16:04:31.463+05:30
e1774a18-9527-4061-af9f-3b85bb0f0529	e6164b6e-c966-4b3e-b898-f21019b6e7b6	2.000	2026-12-16 16:04:31.465+05:30
e1774a18-9527-4061-af9f-3b85bb0f0529	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	2.000	2026-12-16 16:04:31.468+05:30
e1774a18-9527-4061-af9f-3b85bb0f0529	4fabb643-b011-4861-8025-9fb255d0ef3e	2.000	2026-12-16 16:04:31.469+05:30
e1774a18-9527-4061-af9f-3b85bb0f0529	b9a82e1c-54c1-4372-b198-4ac9da3d69b4	2.000	2026-12-16 16:04:31.471+05:30
e1774a18-9527-4061-af9f-3b85bb0f0529	6593d793-3b89-4783-96ad-061a875073f7	2.000	2026-12-16 16:04:31.473+05:30
e1774a18-9527-4061-af9f-3b85bb0f0529	47c0c63f-379a-458a-9324-0795de6b5eda	10.000	2026-12-16 16:04:31.475+05:30
e1774a18-9527-4061-af9f-3b85bb0f0529	1ec666f6-e8f4-44f4-8eba-6238e06e8b5b	10.000	2026-12-16 16:04:31.477+05:30
e1774a18-9527-4061-af9f-3b85bb0f0529	3cab3c07-43f3-4d7d-82d8-1ab9bdded250	10.000	2026-12-16 16:04:31.479+05:30
e1774a18-9527-4061-af9f-3b85bb0f0529	62924c20-3883-466f-8f35-3994f9610a07	10.000	2026-12-16 16:04:31.481+05:30
\.


--
-- Data for Name: stock_transfer_lines; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.stock_transfer_lines (transfer_id, item_id, quantity, value_cents) FROM stdin;
0d991533-d3b6-4785-bb0d-357ad8b81ac4	4fabb643-b011-4861-8025-9fb255d0ef3e	1.000	41195
73b9c2fc-dd1d-4568-bfbb-3d6c8c01c5a6	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	1.000	16445
942ca35e-eb3b-46a0-889d-bee9fc247eae	8b420e5f-9e27-460f-b56b-8cc4eb39ac56	1.000	16445
767f9826-bc1b-4fec-a8b8-6860c594f57c	4fabb643-b011-4861-8025-9fb255d0ef3e	1.000	41195
\.


--
-- Data for Name: stock_transfers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.stock_transfers (id, number, from_location_id, to_location_id, note, created_by_id, created_at) FROM stdin;
0d991533-d3b6-4785-bb0d-357ad8b81ac4	1	2c4ea051-0eab-4189-891e-0ce4326326bb	e1774a18-9527-4061-af9f-3b85bb0f0529	E2E transfer	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 13:20:07.306+05:30
73b9c2fc-dd1d-4568-bfbb-3d6c8c01c5a6	2	2c4ea051-0eab-4189-891e-0ce4326326bb	e1774a18-9527-4061-af9f-3b85bb0f0529	E2E transfer	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 13:20:07.347+05:30
942ca35e-eb3b-46a0-889d-bee9fc247eae	3	e1774a18-9527-4061-af9f-3b85bb0f0529	2c4ea051-0eab-4189-891e-0ce4326326bb	Undo E2E transfer	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 13:20:12.798+05:30
767f9826-bc1b-4fec-a8b8-6860c594f57c	4	e1774a18-9527-4061-af9f-3b85bb0f0529	2c4ea051-0eab-4189-891e-0ce4326326bb	Undo E2E transfer	a82c38c1-033f-4a8e-8c45-b4d21032c3e6	2026-12-17 13:20:12.812+05:30
\.


--
-- Data for Name: tax_rates; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tax_rates (id, code, name, rate_bps, is_active, created_at, updated_at) FROM stdin;
10389445-eab2-4f50-b768-1304bafe9c53	GST	GST	500	t	2026-12-02 13:01:13.069+05:30	2026-12-02 13:01:13.069+05:30
\.


--
-- Data for Name: user_locations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.user_locations (user_id, location_id, created_at) FROM stdin;
560149fc-7114-4c5c-80ae-c686b0891c84	2c4ea051-0eab-4189-891e-0ce4326326bb	2026-12-02 13:01:13.504+05:30
39249bb2-6a22-4773-ae57-0d93bf2c4e8a	2c4ea051-0eab-4189-891e-0ce4326326bb	2026-12-02 13:01:13.611+05:30
90fb1064-4fbb-4643-aaa1-0cac63b33b64	e1774a18-9527-4061-af9f-3b85bb0f0529	2026-12-02 13:01:13.7+05:30
f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	2c4ea051-0eab-4189-891e-0ce4326326bb	2026-12-02 13:01:13.702+05:30
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, email, name, password_hash, pin_hash, role, is_active, failed_login_count, locked_until, failed_pin_count, pin_locked_until, last_login_at, created_at, updated_at, deleted_at) FROM stdin;
90fb1064-4fbb-4643-aaa1-0cac63b33b64	tech2@example.com	Liam Technician	$argon2id$v=19$m=65536,t=3,p=4$9E7uYnSOsLiqTLPCilBbwQ$b2ax2VVLrzppA/3+8SceIoY7QxyEge6hmIpRHQQTP+g	$argon2id$v=19$m=65536,t=3,p=4$p0liydaKdH7k4bObMOkvGg$6XcRtXHsOQkWPl3HGtdcVCuDeKiXkFcmjH4u2oTkADI	TECHNICIAN	t	0	\N	0	\N	\N	2026-12-02 13:01:13.7+05:30	2026-12-02 13:01:13.7+05:30	\N
39249bb2-6a22-4773-ae57-0d93bf2c4e8a	tech1@example.com	Tara Technician	$argon2id$v=19$m=65536,t=3,p=4$9E7uYnSOsLiqTLPCilBbwQ$b2ax2VVLrzppA/3+8SceIoY7QxyEge6hmIpRHQQTP+g	$argon2id$v=19$m=65536,t=3,p=4$0T3lyFMX87iQCH3TubageA$6ZmIbXF8dh+nJH6rUvWrnm2hNQ0LbF5Ki+Xox0BHcW0	TECHNICIAN	t	0	\N	0	\N	2026-12-17 13:31:17.703+05:30	2026-12-02 13:01:13.611+05:30	2026-12-17 13:31:17.704+05:30	\N
560149fc-7114-4c5c-80ae-c686b0891c84	manager.nisku@example.com	Marcus Manager	$argon2id$v=19$m=65536,t=3,p=4$9E7uYnSOsLiqTLPCilBbwQ$b2ax2VVLrzppA/3+8SceIoY7QxyEge6hmIpRHQQTP+g	$argon2id$v=19$m=65536,t=3,p=4$Sw3CklqpBwlfs089Vha7eg$mkVSVEOdCySUXC2pkz5aGUFAorqkBehJpOMJlAvK9VA	MANAGER	t	0	\N	0	\N	2026-12-18 11:40:44.315+05:30	2026-12-02 13:01:13.504+05:30	2026-12-18 11:40:44.317+05:30	\N
f9e4527b-9fc8-4ee6-be9a-62d209ec20c3	ipad.nisku@example.com	Nisku shop iPad	$argon2id$v=19$m=65536,t=3,p=4$9E7uYnSOsLiqTLPCilBbwQ$b2ax2VVLrzppA/3+8SceIoY7QxyEge6hmIpRHQQTP+g	\N	SHARED_DEVICE	t	0	\N	0	\N	2026-12-16 16:09:17.999+05:30	2026-12-02 13:01:13.702+05:30	2026-12-16 16:09:18.001+05:30	\N
a82c38c1-033f-4a8e-8c45-b4d21032c3e6	owner@example.com	Olivia Owner	$argon2id$v=19$m=65536,t=3,p=4$9E7uYnSOsLiqTLPCilBbwQ$b2ax2VVLrzppA/3+8SceIoY7QxyEge6hmIpRHQQTP+g	\N	OWNER	t	0	\N	0	\N	2026-12-18 12:48:48.834+05:30	2026-12-02 13:01:13.377+05:30	2026-12-18 12:48:48.836+05:30	\N
\.


--
-- Data for Name: vehicles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.vehicles (id, customer_id, year, make, model, "trim", vin, license_plate, colour, notes, created_at, updated_at, deleted_at) FROM stdin;
71028410-29de-41d4-b231-8803f625f9ec	00de9948-6706-40c6-9757-5c78160d6f64	2022	Chevrolet	Silverado 1500	\N	08DTGNLS6WVXXBZ6G	WYZ-8914	Red	\N	2026-12-02 13:01:13.809+05:30	2026-12-02 13:01:13.809+05:30	\N
2771de1d-2da4-4b0c-8dba-0cb54aa2cd7c	17fdd329-8b54-42fd-8e62-2779421113f1	2024	Hyundai	Elantra	\N	H6DXZU3V6E8Z04H93	TJY-9121	White	\N	2026-12-02 13:01:13.819+05:30	2026-12-02 13:01:13.819+05:30	\N
bb507412-ff15-4944-b242-c96e42a7325c	4d11988b-ba42-4c7b-bf84-5c1608e4b547	2022	Nissan	Rogue	\N	4FBH1C0X707BM0E40	WHD-7920	Silver	\N	2026-12-02 13:01:13.819+05:30	2026-12-02 13:01:13.819+05:30	\N
57990031-deb4-44d1-a9f5-dbdf56bd2dea	3bf68700-c3ea-43fb-8225-e264888d7d36	2022	Toyota	Corolla	\N	N3H80AW5KT1EAWTE3	JTY-6236	Grey	\N	2026-12-02 13:01:13.82+05:30	2026-12-02 13:01:13.82+05:30	\N
166eee51-5c73-480a-9dc8-801cdcbd8f39	4ee85f56-19b8-47e0-8a54-abfa2a8386d8	2018	Ram	1500	\N	1UDU1L629DPXPE86W	BBY-4913	White	\N	2026-12-02 13:01:13.821+05:30	2026-12-02 13:01:13.821+05:30	\N
012d5861-f596-4f33-a67a-457e8d568dc8	cc2cd27f-9187-45a7-bfd3-ad1bef5283ba	2014	Chevrolet	Express	\N	2RX5AJ2YVEMU1XUP8	KVG-7308	Silver	\N	2026-12-02 13:01:13.822+05:30	2026-12-02 13:01:13.822+05:30	\N
6e4fbcfa-bf8f-4739-964d-d7b0a1167b5d	bc128b35-33b5-40e7-aff2-a433c3f676d9	2017	Jeep	Grand Cherokee	\N	BL5ADARB5JW30A6T1	PDO-3756	Red	\N	2026-12-02 13:01:13.823+05:30	2026-12-02 13:01:13.823+05:30	\N
dc677b6f-aff6-4d85-ac4e-53d433cea64d	5b81d201-be09-49d7-97a9-fdd676ee61bf	2021	Ford	F-250 Super Duty	\N	7029YWV1CG9KG8XUM	ERR-8894	White	\N	2026-12-02 13:01:13.823+05:30	2026-12-02 13:01:13.823+05:30	\N
9c0d40a9-cef2-4dd2-b418-c4ebd926c335	3991d34b-6194-40f9-b9a9-a73785cc3b3c	2014	Subaru	Outback	\N	1VUX6N20N8WHPN00V	SNB-6598	White	\N	2026-12-02 13:01:13.824+05:30	2026-12-02 13:01:13.824+05:30	\N
84ae7620-1a8a-48b7-ab74-fb4f1d8d7591	834f964f-da5a-4c6f-b02d-e732da805f77	2021	Toyota	Highlander	\N	LXNER897PS7GN95V5	SSR-8264	Grey	\N	2026-12-02 13:01:13.826+05:30	2026-12-02 13:01:13.826+05:30	\N
3d32a5de-da2c-4973-9b1d-cb34b68bbe2c	74c62ea8-c9d0-49ae-b612-0229d337b476	2024	Toyota	Corolla	\N	ERLAYVFD18300ZJ74	YIC-9144	Blue	\N	2026-12-02 13:01:13.827+05:30	2026-12-02 13:01:13.827+05:30	\N
69fd8e35-fa1d-4628-9c5d-844bb4c65de6	473d4517-86b8-4fe5-8235-fad0ba05987b	2015	Toyota	Highlander	\N	VNB0HWRZHS4CJVN73	PUA-7179	Black	\N	2026-12-02 13:01:13.828+05:30	2026-12-02 13:01:13.828+05:30	\N
fa39b0d2-9fcc-41b9-96e0-a37d6314afff	8a3fc0e7-50de-4495-a255-bfae92bf81be	2024	Honda	CR-V	\N	ZKAWG56WF0247Y93F	QVB-4626	Black	\N	2026-12-02 13:01:13.829+05:30	2026-12-02 13:01:13.829+05:30	\N
d102e98e-327c-4714-96f3-85c7d91cd7d4	5bc7b2de-60db-400e-af5f-0d03848a47b6	2016	Hyundai	Tucson	\N	C20SLA5P439E057G8	CZM-6935	Black	\N	2026-12-02 13:01:13.829+05:30	2026-12-02 13:01:13.829+05:30	\N
cade1343-c31f-4f9f-aeb6-af704c6be4ee	df9016b1-7b74-4a4a-a540-42cbbc3e2264	2025	Honda	Pilot	\N	XCWE6CG2Z9NNTC70G	GRA-3635	Blue	\N	2026-12-02 13:01:13.83+05:30	2026-12-02 13:01:13.83+05:30	\N
36f8999c-3dd1-4e35-aec9-81c5d5c0ae51	140ea1dd-2c8f-4d87-87b0-be42b5c0ac7a	2012	Chevrolet	Tahoe	\N	ZC2864SRZ91FE3F3W	DHZ-7962	Red	\N	2026-12-02 13:01:13.831+05:30	2026-12-02 13:01:13.831+05:30	\N
5a3e17f9-a957-4cf3-be76-01f62fedb16e	9bc66444-d6dc-44ad-9fda-42a0965a4438	2025	Chevrolet	Silverado 1500	\N	TJNEK67HDM320PLCZ	SLM-0028	Red	\N	2026-12-02 13:01:13.831+05:30	2026-12-02 13:01:13.831+05:30	\N
7366ef2f-aa78-4db5-91ef-94381c86b7f7	a240a5ea-6d0f-4d68-ac36-58aab32f8a51	2017	Jeep	Grand Cherokee	\N	JGTB1XJ066LRZC1X0	AXE-3650	Red	\N	2026-12-02 13:01:13.832+05:30	2026-12-02 13:01:13.832+05:30	\N
ec34bdd8-ca30-4eb0-adba-a972979f6d12	fcdc71de-ed25-4dc3-8a0f-3b7e728115a6	2022	Jeep	Grand Cherokee	\N	NTEBR8P27GTV95ENK	NWV-4982	White	\N	2026-12-02 13:01:13.833+05:30	2026-12-02 13:01:13.833+05:30	\N
406c772b-ad1b-4757-bd59-686ad6853862	4ca43d02-080c-48db-bf17-0364e0499124	2021	GMC	Yukon	\N	2FU8Y0KU4CGKYM8C2	CPO-9654	Blue	\N	2026-12-02 13:01:13.833+05:30	2026-12-02 13:01:13.833+05:30	\N
b99af353-8883-4838-88ff-84367f1d0e61	17fdd329-8b54-42fd-8e62-2779421113f1	2016	Subaru	Forester	\N	PSMW2SHHBCLGMTX5V	CTV-9188	Black	\N	2026-12-02 13:01:13.834+05:30	2026-12-02 13:01:13.834+05:30	\N
6fdff03d-7d18-43f6-91ae-5daec56fd563	140ea1dd-2c8f-4d87-87b0-be42b5c0ac7a	2024	Nissan	Frontier	\N	BTKP29JH1NLW4UVHX	RBE-5152	Silver	\N	2026-12-02 13:01:13.835+05:30	2026-12-02 13:01:13.835+05:30	\N
5aabad2b-ff22-4c05-95e6-dc2364f0c43b	cc2cd27f-9187-45a7-bfd3-ad1bef5283ba	2020	Chevrolet	Silverado 1500	\N	P5DH7VPH4P5L7N66X	VQR-2334	White	\N	2026-12-02 13:01:13.835+05:30	2026-12-02 13:01:13.835+05:30	\N
56f27723-a04f-4bf3-ab11-31602cf3ef58	fcdc71de-ed25-4dc3-8a0f-3b7e728115a6	2019	Jeep	Grand Cherokee	\N	BH44JLT87H12DCTFL	IZX-5911	Blue	\N	2026-12-02 13:01:13.836+05:30	2026-12-02 13:01:13.836+05:30	\N
40617f78-87dd-443f-913d-dbeaf14ef8ea	4d11988b-ba42-4c7b-bf84-5c1608e4b547	2017	Toyota	Highlander	\N	X6SHZMDL7YK30VLTF	KKV-7783	Blue	\N	2026-12-02 13:01:13.837+05:30	2026-12-02 13:01:13.837+05:30	\N
0b095555-0b26-41f3-a104-9c615556f3df	4ee85f56-19b8-47e0-8a54-abfa2a8386d8	2013	Subaru	Forester	\N	T7AFMDSJH9DSZKM6B	NCM-4061	Silver	\N	2026-12-02 13:01:13.837+05:30	2026-12-02 13:01:13.837+05:30	\N
b4b9006e-8a9d-4616-b294-841486fe1133	df9016b1-7b74-4a4a-a540-42cbbc3e2264	2012	Jeep	Wrangler	\N	G1VWGHAB09E40SG5V	TEC-8096	White	\N	2026-12-02 13:01:13.838+05:30	2026-12-02 13:01:13.838+05:30	\N
5455e41e-ad1a-49b0-a678-55d6cefff73d	3bf68700-c3ea-43fb-8225-e264888d7d36	2024	Jeep	Grand Cherokee	\N	S7HAX25HH373SBZGD	YFF-7831	Red	\N	2026-12-02 13:01:13.839+05:30	2026-12-02 13:01:13.839+05:30	\N
8ba1e0e2-d1f9-4035-9011-6c2201a8b270	01ae4087-bd50-43a9-98e8-dad55f52645b	2024	Ram	1500	\N	101HB7S6ARV9UVYJ0	AXZ-9007	Blue	\N	2026-12-02 13:01:13.839+05:30	2026-12-02 13:01:13.839+05:30	\N
0f2fcfdb-000a-4544-a17d-9e2cdc6a6562	a2b6084b-7f96-4d34-9507-5a724d21c281	2015	Ram	2500	\N	KK24HHJ7ED2MAD2KA	CVD-3883	Black	\N	2026-12-02 13:01:13.84+05:30	2026-12-02 13:01:13.84+05:30	\N
d39d62c4-2da5-4e24-bce2-e816e80773dd	9777f9c8-23f4-4704-ab43-448f68b66477	2016	Chevrolet	Silverado 1500	\N	FHPH440W06GDE93DV	KQG-3056	White	\N	2026-12-02 13:01:13.841+05:30	2026-12-02 13:01:13.841+05:30	\N
0cef2ff3-eb4e-4e53-9487-71985669b470	4be877ef-72b4-4edb-a117-772de62348eb	2020	Subaru	Outback	\N	XRRX1B311J47CGXJR	TJD-6324	White	\N	2026-12-02 13:01:13.842+05:30	2026-12-02 13:01:13.842+05:30	\N
22a4399b-b6d4-44da-8890-b6a05ff0c4b5	95b542d3-d2bf-40a2-8e19-8de29fe63546	2023	Chevrolet	Equinox	\N	63S0YFGTCK31FHUWH	OBN-1976	Grey	\N	2026-12-02 13:01:13.843+05:30	2026-12-02 13:01:13.843+05:30	\N
87dcdf5d-5dbf-4f8e-8e23-bacb5362a3c5	37f9c1c2-ec51-4d2f-82ac-4216113f7260	2015	Nissan	Rogue	\N	LH4LX3TTFCBPY64G4	XDO-9658	Black	\N	2026-12-02 13:01:13.844+05:30	2026-12-02 13:01:13.844+05:30	\N
0df8bbee-beb0-44d1-9331-d79c3db94158	d9846332-bebe-4226-8532-b68af4f09264	2022	Honda	Civic	\N	WUK5373Z1AT1RBUXP	VPK-4269	Black	\N	2026-12-02 13:01:13.844+05:30	2026-12-02 13:01:13.844+05:30	\N
8a03c898-7ca1-481e-9d87-0c9c61054b6f	46501b42-ad61-4b94-859d-8560bc67162d	2024	Toyota	Highlander	\N	NR26GFT73JUJHCAT1	MLI-7149	Red	\N	2026-12-02 13:01:13.845+05:30	2026-12-02 13:01:13.845+05:30	\N
c2bc6ac7-37a0-4862-9931-164ef1c98736	2a6552f3-b970-4601-9fb5-69c6bdfb2fd0	2013	Subaru	Forester	\N	1H2K9FEFD592FGEXZ	TBK-8225	Grey	\N	2026-12-02 13:01:13.846+05:30	2026-12-02 13:01:13.846+05:30	\N
72fdc4ee-3f46-4257-82d1-0b0a9cac8836	010b877e-f737-45a9-a9b2-1838e1d9b80f	2013	Honda	Pilot	\N	81RD5N2R7X96S3PJJ	TSK-9820	Grey	\N	2026-12-02 13:01:13.847+05:30	2026-12-02 13:01:13.847+05:30	\N
6ce3b440-7bd6-49a3-acf5-c1cbb058c4b5	01ae4087-bd50-43a9-98e8-dad55f52645b	2018	Chevrolet	Express	\N	GZXPYRLJL6ZCBDTB4	HKY-4274	Black	\N	2026-12-02 13:01:13.847+05:30	2026-12-02 13:01:13.847+05:30	\N
e08f9079-5649-4046-9c18-ff935baac672	a2b6084b-7f96-4d34-9507-5a724d21c281	2013	Jeep	Wrangler	\N	Y758F2DMGFU1GA1AM	VXQ-5145	Grey	\N	2026-12-02 13:01:13.848+05:30	2026-12-02 13:01:13.848+05:30	\N
d865da7c-9b0d-491f-a9be-b81337054190	9777f9c8-23f4-4704-ab43-448f68b66477	2022	Honda	Civic	\N	WP8NZ8SE45TSMEAEV	GIH-2524	Silver	\N	2026-12-02 13:01:13.849+05:30	2026-12-02 13:01:13.849+05:30	\N
70a98862-2428-4a0d-951e-f8441b56a19f	4be877ef-72b4-4edb-a117-772de62348eb	2020	Toyota	Tacoma	\N	2LGGUFG0RRAK6AB7C	EHK-6069	Silver	\N	2026-12-02 13:01:13.849+05:30	2026-12-02 13:01:13.849+05:30	\N
0a1a3e01-3762-47fe-9db3-df78fa78a710	95b542d3-d2bf-40a2-8e19-8de29fe63546	2015	Ford	Escape	\N	1UVZA2FWE2MWNSA9K	GTV-9572	White	\N	2026-12-02 13:01:13.85+05:30	2026-12-02 13:01:13.85+05:30	\N
29e2058e-e027-4c17-868b-d4d5998c2a65	37f9c1c2-ec51-4d2f-82ac-4216113f7260	2014	Subaru	Outback	\N	Y49G0DXZLHAJVF5RK	QXJ-7415	Red	\N	2026-12-02 13:01:13.851+05:30	2026-12-02 13:01:13.851+05:30	\N
f022fe54-e9da-4b64-8531-f5f9b3241d90	d9846332-bebe-4226-8532-b68af4f09264	2025	Ram	ProMaster	\N	3J3N0YYD34S30W1XU	TOA-4509	Red	\N	2026-12-02 13:01:13.851+05:30	2026-12-02 13:01:13.851+05:30	\N
8acbb70d-5494-44f3-a2da-786c1ce81091	46501b42-ad61-4b94-859d-8560bc67162d	2020	GMC	Sierra 1500	\N	TW0L52PGWC9AHRSL5	TQN-4622	Grey	\N	2026-12-02 13:01:13.852+05:30	2026-12-02 13:01:13.852+05:30	\N
35a6d3df-5ea0-4998-a678-5bfe1d6e2bac	2a6552f3-b970-4601-9fb5-69c6bdfb2fd0	2016	Chevrolet	Express	\N	3VVTFWVP375UBFWAP	CFW-4714	Grey	\N	2026-12-02 13:01:13.853+05:30	2026-12-02 13:01:13.853+05:30	\N
7742632a-ce5a-471d-8faa-eff9fc86f58d	010b877e-f737-45a9-a9b2-1838e1d9b80f	2012	Toyota	Corolla	\N	P66WNYUP0ARFDLNVY	PQX-7257	Black	\N	2026-12-02 13:01:13.853+05:30	2026-12-02 13:01:13.853+05:30	\N
3a29154f-4cfc-48b8-9601-872ef0d4c701	01ae4087-bd50-43a9-98e8-dad55f52645b	2025	Nissan	Rogue	\N	ZWZ0VX7HFZ1WFATPN	ODB-6722	Silver	\N	2026-12-02 13:01:13.854+05:30	2026-12-02 13:01:13.854+05:30	\N
7c976c87-9866-4f03-a406-a74d9db7b6a8	a2b6084b-7f96-4d34-9507-5a724d21c281	2012	Chevrolet	Equinox	\N	K4JA5WKGW2PXWRMLP	FBG-3944	Black	\N	2026-12-02 13:01:13.855+05:30	2026-12-02 13:01:13.855+05:30	\N
404bd76c-4596-4924-871d-b1b0cb8d2b00	9777f9c8-23f4-4704-ab43-448f68b66477	2014	Jeep	Grand Cherokee	\N	2AXBB2DGSBZ174ZKH	SNZ-4390	Silver	\N	2026-12-02 13:01:13.855+05:30	2026-12-02 13:01:13.855+05:30	\N
213d065c-5bf2-47f9-94e8-0b78504fd565	4be877ef-72b4-4edb-a117-772de62348eb	2014	Ford	Explorer	\N	JYGLRE155FNC4FN2B	XLT-7041	Silver	\N	2026-12-02 13:01:13.856+05:30	2026-12-02 13:01:13.856+05:30	\N
f6837f2d-8b0c-4454-9ed8-a3274418e7a3	95b542d3-d2bf-40a2-8e19-8de29fe63546	2015	Toyota	Corolla	\N	R18THG1ZX5LCNK1GT	MWK-6390	Grey	\N	2026-12-02 13:01:13.857+05:30	2026-12-02 13:01:13.857+05:30	\N
6dcb05b3-33ba-4bf7-ba67-a43ac5523c16	37f9c1c2-ec51-4d2f-82ac-4216113f7260	2024	Subaru	Forester	\N	MT7SKBAU77VA5SUY2	DQF-1076	Red	\N	2026-12-02 13:01:13.857+05:30	2026-12-02 13:01:13.857+05:30	\N
c4455540-939b-45ac-aa40-1229d039f0d3	d9846332-bebe-4226-8532-b68af4f09264	2019	Toyota	Highlander	\N	G5JYMH8TFKDTS1U90	WZC-3935	Silver	\N	2026-12-02 13:01:13.858+05:30	2026-12-02 13:01:13.858+05:30	\N
5194f9c1-855b-45fa-9138-c39ce42d0461	46501b42-ad61-4b94-859d-8560bc67162d	2021	Toyota	RAV4	\N	89E2FLY0G1VVLRY3B	ASW-1925	Silver	\N	2026-12-02 13:01:13.859+05:30	2026-12-02 13:01:13.859+05:30	\N
2eedc591-0b3c-4b4c-b3a6-eba40f9009b7	2a6552f3-b970-4601-9fb5-69c6bdfb2fd0	2014	Jeep	Wrangler	\N	4JBL343BMG5KUR6MR	LNA-3912	Black	\N	2026-12-02 13:01:13.86+05:30	2026-12-02 13:01:13.86+05:30	\N
46b22a72-6557-4ae8-8f44-b55e1125d078	010b877e-f737-45a9-a9b2-1838e1d9b80f	2019	Honda	Civic	\N	WZGMGDC9F88KDN313	DYG-2073	Blue	\N	2026-12-02 13:01:13.861+05:30	2026-12-02 13:01:13.861+05:30	\N
4ddeb4d0-3043-43d6-a08d-65469ad96598	01ae4087-bd50-43a9-98e8-dad55f52645b	2016	GMC	Terrain	\N	1YYBBHXA39PS2PVJA	RFI-2511	White	\N	2026-12-02 13:01:13.862+05:30	2026-12-02 13:01:13.862+05:30	\N
62c2b75d-59a6-4444-a735-a45d8c8066db	a2b6084b-7f96-4d34-9507-5a724d21c281	2016	Nissan	Rogue	\N	WMJ8ATX538037ZNUB	IVW-5292	Red	\N	2026-12-02 13:01:13.863+05:30	2026-12-02 13:01:13.863+05:30	\N
4633af72-9a9e-47b9-8fb3-1a120a6db3e7	0f45b170-3d04-42cf-a6bb-65e51003d67b	2022	Toyota	RAV4	\N	\N	\N	\N	\N	2026-12-07 15:23:17.969+05:30	2026-12-07 15:23:17.969+05:30	\N
1a26d261-2977-4114-92f3-9d113e7f57b5	6aa5369b-ac0a-4bc6-8aab-c234f6dd310b	2022	Toyota	RAV4	\N	\N	\N	\N	\N	2026-12-07 15:23:46.144+05:30	2026-12-07 15:23:46.144+05:30	\N
74e28c5e-998d-4920-adb1-225370424a6c	6b0e6c26-fcb7-4bf7-aebf-f654a54e8af1	2022	Toyota	RAV4	\N	\N	\N	\N	\N	2026-12-07 15:24:13.674+05:30	2026-12-07 15:24:13.674+05:30	\N
e05aa828-79b7-4f99-899a-341df5b56620	cb6c33ec-40d3-4c8b-9e67-1826ed00f2b3	2022	Toyota	RAV4	\N	\N	\N	\N	\N	2026-12-07 15:28:11.103+05:30	2026-12-07 15:28:11.103+05:30	\N
5d418f7a-c56c-4115-b3f5-2163bf978c6f	182426d3-6079-44e5-a32f-6ea352884e23	2022	Toyota	RAV4	\N	\N	\N	\N	\N	2026-12-07 15:28:37.078+05:30	2026-12-07 15:28:37.078+05:30	\N
d0bd9405-a885-4009-a914-ebb00b1e3990	f71648a7-6519-46ee-8211-fab2b9859906	2022	Toyota	RAV4	\N	\N	\N	\N	\N	2026-12-08 11:42:59.473+05:30	2026-12-08 11:42:59.473+05:30	\N
7d4b919f-1494-4c2a-b546-1d9fd2ff976c	ce8cc6dd-b073-4975-8f8b-93846b90e9d2	2022	Toyota	RAV4	\N	\N	\N	\N	\N	2026-12-09 11:13:12.312+05:30	2026-12-09 11:13:12.312+05:30	\N
07d17817-f2c5-4364-83e1-2d6cef5bcd3f	cc020777-5e77-4df2-a704-febd480f028d	2022	Toyota	RAV4	\N	\N	\N	\N	\N	2026-12-09 15:50:21.391+05:30	2026-12-09 15:50:21.391+05:30	\N
\.


--
-- Name: audit_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.audit_logs_id_seq', 632, true);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: business_settings business_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.business_settings
    ADD CONSTRAINT business_settings_pkey PRIMARY KEY (id);


--
-- Name: catalog_item_prices catalog_item_prices_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalog_item_prices
    ADD CONSTRAINT catalog_item_prices_pkey PRIMARY KEY (item_id, price_tier_id);


--
-- Name: catalog_items catalog_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalog_items
    ADD CONSTRAINT catalog_items_pkey PRIMARY KEY (id);


--
-- Name: customers customers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_pkey PRIMARY KEY (id);


--
-- Name: disclaimers disclaimers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.disclaimers
    ADD CONSTRAINT disclaimers_pkey PRIMARY KEY (id);


--
-- Name: invoice_lines invoice_lines_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invoice_lines
    ADD CONSTRAINT invoice_lines_pkey PRIMARY KEY (id);


--
-- Name: invoices invoices_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_pkey PRIMARY KEY (id);


--
-- Name: job_lines job_lines_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_lines
    ADD CONSTRAINT job_lines_pkey PRIMARY KEY (id);


--
-- Name: job_notes job_notes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_notes
    ADD CONSTRAINT job_notes_pkey PRIMARY KEY (id);


--
-- Name: job_photos job_photos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_photos
    ADD CONSTRAINT job_photos_pkey PRIMARY KEY (id);


--
-- Name: job_status_changes job_status_changes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_status_changes
    ADD CONSTRAINT job_status_changes_pkey PRIMARY KEY (id);


--
-- Name: jobs jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_pkey PRIMARY KEY (id);


--
-- Name: locations locations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_pkey PRIMARY KEY (id);


--
-- Name: number_sequences number_sequences_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.number_sequences
    ADD CONSTRAINT number_sequences_pkey PRIMARY KEY (key);


--
-- Name: payment_allocations payment_allocations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_allocations
    ADD CONSTRAINT payment_allocations_pkey PRIMARY KEY (id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: price_tiers price_tiers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.price_tiers
    ADD CONSTRAINT price_tiers_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: stock_count_lines stock_count_lines_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_count_lines
    ADD CONSTRAINT stock_count_lines_pkey PRIMARY KEY (count_id, item_id);


--
-- Name: stock_counts stock_counts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_counts
    ADD CONSTRAINT stock_counts_pkey PRIMARY KEY (id);


--
-- Name: stock_movements stock_movements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_pkey PRIMARY KEY (id);


--
-- Name: stock_settings stock_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_settings
    ADD CONSTRAINT stock_settings_pkey PRIMARY KEY (location_id, item_id);


--
-- Name: stock_transfer_lines stock_transfer_lines_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfer_lines
    ADD CONSTRAINT stock_transfer_lines_pkey PRIMARY KEY (transfer_id, item_id);


--
-- Name: stock_transfers stock_transfers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfers
    ADD CONSTRAINT stock_transfers_pkey PRIMARY KEY (id);


--
-- Name: tax_rates tax_rates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tax_rates
    ADD CONSTRAINT tax_rates_pkey PRIMARY KEY (id);


--
-- Name: user_locations user_locations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_locations
    ADD CONSTRAINT user_locations_pkey PRIMARY KEY (user_id, location_id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: vehicles vehicles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vehicles
    ADD CONSTRAINT vehicles_pkey PRIMARY KEY (id);


--
-- Name: audit_logs_entity_type_entity_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_entity_type_entity_id_idx ON public.audit_logs USING btree (entity_type, entity_id);


--
-- Name: audit_logs_location_id_occurred_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_location_id_occurred_at_idx ON public.audit_logs USING btree (location_id, occurred_at);


--
-- Name: audit_logs_occurred_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX audit_logs_occurred_at_idx ON public.audit_logs USING btree (occurred_at);


--
-- Name: catalog_items_code_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX catalog_items_code_key ON public.catalog_items USING btree (code);


--
-- Name: customers_display_name_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX customers_display_name_idx ON public.customers USING btree (display_name);


--
-- Name: customers_phone_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX customers_phone_idx ON public.customers USING btree (phone);


--
-- Name: invoice_lines_invoice_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX invoice_lines_invoice_id_idx ON public.invoice_lines USING btree (invoice_id);


--
-- Name: invoices_customer_id_issue_date_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX invoices_customer_id_issue_date_idx ON public.invoices USING btree (customer_id, issue_date);


--
-- Name: invoices_job_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX invoices_job_id_idx ON public.invoices USING btree (job_id);


--
-- Name: invoices_location_id_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX invoices_location_id_status_idx ON public.invoices USING btree (location_id, status);


--
-- Name: invoices_number_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX invoices_number_key ON public.invoices USING btree (number);


--
-- Name: invoices_one_active_per_job; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX invoices_one_active_per_job ON public.invoices USING btree (job_id) WHERE (status <> 'VOID'::public.invoice_status);


--
-- Name: job_lines_job_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX job_lines_job_id_idx ON public.job_lines USING btree (job_id);


--
-- Name: job_notes_job_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX job_notes_job_id_idx ON public.job_notes USING btree (job_id);


--
-- Name: job_photos_job_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX job_photos_job_id_idx ON public.job_photos USING btree (job_id);


--
-- Name: job_status_changes_job_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX job_status_changes_job_id_idx ON public.job_status_changes USING btree (job_id);


--
-- Name: jobs_customer_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX jobs_customer_id_idx ON public.jobs USING btree (customer_id);


--
-- Name: jobs_location_id_scheduled_start_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX jobs_location_id_scheduled_start_idx ON public.jobs USING btree (location_id, scheduled_start);


--
-- Name: jobs_location_id_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX jobs_location_id_status_idx ON public.jobs USING btree (location_id, status);


--
-- Name: jobs_number_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX jobs_number_key ON public.jobs USING btree (number);


--
-- Name: locations_code_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX locations_code_key ON public.locations USING btree (code);


--
-- Name: payment_allocations_invoice_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payment_allocations_invoice_id_idx ON public.payment_allocations USING btree (invoice_id);


--
-- Name: payment_allocations_payment_id_invoice_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX payment_allocations_payment_id_invoice_id_key ON public.payment_allocations USING btree (payment_id, invoice_id);


--
-- Name: payments_customer_id_received_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payments_customer_id_received_at_idx ON public.payments USING btree (customer_id, received_at);


--
-- Name: payments_location_id_received_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payments_location_id_received_at_idx ON public.payments USING btree (location_id, received_at);


--
-- Name: price_tiers_code_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX price_tiers_code_key ON public.price_tiers USING btree (code);


--
-- Name: sessions_user_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sessions_user_id_idx ON public.sessions USING btree (user_id);


--
-- Name: stock_counts_location_id_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX stock_counts_location_id_status_idx ON public.stock_counts USING btree (location_id, status);


--
-- Name: stock_counts_number_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX stock_counts_number_key ON public.stock_counts USING btree (number);


--
-- Name: stock_movements_count_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX stock_movements_count_id_idx ON public.stock_movements USING btree (count_id);


--
-- Name: stock_movements_job_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX stock_movements_job_id_idx ON public.stock_movements USING btree (job_id);


--
-- Name: stock_movements_location_id_item_id_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX stock_movements_location_id_item_id_created_at_idx ON public.stock_movements USING btree (location_id, item_id, created_at);


--
-- Name: stock_movements_transfer_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX stock_movements_transfer_id_idx ON public.stock_movements USING btree (transfer_id);


--
-- Name: stock_transfers_from_location_id_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX stock_transfers_from_location_id_created_at_idx ON public.stock_transfers USING btree (from_location_id, created_at);


--
-- Name: stock_transfers_number_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX stock_transfers_number_key ON public.stock_transfers USING btree (number);


--
-- Name: stock_transfers_to_location_id_created_at_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX stock_transfers_to_location_id_created_at_idx ON public.stock_transfers USING btree (to_location_id, created_at);


--
-- Name: tax_rates_code_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX tax_rates_code_key ON public.tax_rates USING btree (code);


--
-- Name: user_locations_location_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX user_locations_location_id_idx ON public.user_locations USING btree (location_id);


--
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- Name: vehicles_customer_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX vehicles_customer_id_idx ON public.vehicles USING btree (customer_id);


--
-- Name: vehicles_vin_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX vehicles_vin_idx ON public.vehicles USING btree (vin);


--
-- Name: audit_logs audit_logs_no_update_delete; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER audit_logs_no_update_delete BEFORE DELETE OR UPDATE ON public.audit_logs FOR EACH ROW EXECUTE FUNCTION public.audit_logs_append_only();


--
-- Name: stock_movements stock_movements_no_update_delete; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER stock_movements_no_update_delete BEFORE DELETE OR UPDATE ON public.stock_movements FOR EACH ROW EXECUTE FUNCTION public.stock_movements_append_only();


--
-- Name: stock_transfer_lines stock_transfer_lines_append_only; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER stock_transfer_lines_append_only BEFORE DELETE OR UPDATE ON public.stock_transfer_lines FOR EACH ROW EXECUTE FUNCTION public.stock_transfers_append_only();


--
-- Name: stock_transfers stock_transfers_append_only; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER stock_transfers_append_only BEFORE DELETE OR UPDATE ON public.stock_transfers FOR EACH ROW EXECUTE FUNCTION public.stock_transfers_append_only();


--
-- Name: business_settings business_settings_default_disclaimer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.business_settings
    ADD CONSTRAINT business_settings_default_disclaimer_id_fkey FOREIGN KEY (default_disclaimer_id) REFERENCES public.disclaimers(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: catalog_item_prices catalog_item_prices_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalog_item_prices
    ADD CONSTRAINT catalog_item_prices_item_id_fkey FOREIGN KEY (item_id) REFERENCES public.catalog_items(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: catalog_item_prices catalog_item_prices_price_tier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalog_item_prices
    ADD CONSTRAINT catalog_item_prices_price_tier_id_fkey FOREIGN KEY (price_tier_id) REFERENCES public.price_tiers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: catalog_items catalog_items_disclaimer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.catalog_items
    ADD CONSTRAINT catalog_items_disclaimer_id_fkey FOREIGN KEY (disclaimer_id) REFERENCES public.disclaimers(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: customers customers_price_tier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_price_tier_id_fkey FOREIGN KEY (price_tier_id) REFERENCES public.price_tiers(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: invoice_lines invoice_lines_invoice_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invoice_lines
    ADD CONSTRAINT invoice_lines_invoice_id_fkey FOREIGN KEY (invoice_id) REFERENCES public.invoices(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: invoices invoices_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: invoices invoices_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: invoices invoices_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: job_lines job_lines_catalog_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_lines
    ADD CONSTRAINT job_lines_catalog_item_id_fkey FOREIGN KEY (catalog_item_id) REFERENCES public.catalog_items(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: job_lines job_lines_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_lines
    ADD CONSTRAINT job_lines_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: job_notes job_notes_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_notes
    ADD CONSTRAINT job_notes_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: job_photos job_photos_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_photos
    ADD CONSTRAINT job_photos_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: job_status_changes job_status_changes_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_status_changes
    ADD CONSTRAINT job_status_changes_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: jobs jobs_assigned_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_assigned_user_id_fkey FOREIGN KEY (assigned_user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: jobs jobs_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: jobs jobs_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: jobs jobs_price_tier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_price_tier_id_fkey FOREIGN KEY (price_tier_id) REFERENCES public.price_tiers(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: jobs jobs_vehicle_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_vehicle_id_fkey FOREIGN KEY (vehicle_id) REFERENCES public.vehicles(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: locations locations_default_tax_rate_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_default_tax_rate_id_fkey FOREIGN KEY (default_tax_rate_id) REFERENCES public.tax_rates(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: payment_allocations payment_allocations_invoice_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_allocations
    ADD CONSTRAINT payment_allocations_invoice_id_fkey FOREIGN KEY (invoice_id) REFERENCES public.invoices(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: payment_allocations payment_allocations_payment_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_allocations
    ADD CONSTRAINT payment_allocations_payment_id_fkey FOREIGN KEY (payment_id) REFERENCES public.payments(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: payments payments_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: payments payments_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: sessions sessions_acting_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_acting_user_id_fkey FOREIGN KEY (acting_user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: sessions sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: stock_count_lines stock_count_lines_count_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_count_lines
    ADD CONSTRAINT stock_count_lines_count_id_fkey FOREIGN KEY (count_id) REFERENCES public.stock_counts(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: stock_count_lines stock_count_lines_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_count_lines
    ADD CONSTRAINT stock_count_lines_item_id_fkey FOREIGN KEY (item_id) REFERENCES public.catalog_items(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: stock_counts stock_counts_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_counts
    ADD CONSTRAINT stock_counts_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: stock_movements stock_movements_count_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_count_id_fkey FOREIGN KEY (count_id) REFERENCES public.stock_counts(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: stock_movements stock_movements_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_item_id_fkey FOREIGN KEY (item_id) REFERENCES public.catalog_items(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: stock_movements stock_movements_job_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_job_id_fkey FOREIGN KEY (job_id) REFERENCES public.jobs(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: stock_movements stock_movements_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: stock_movements stock_movements_transfer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_movements
    ADD CONSTRAINT stock_movements_transfer_id_fkey FOREIGN KEY (transfer_id) REFERENCES public.stock_transfers(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: stock_settings stock_settings_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_settings
    ADD CONSTRAINT stock_settings_item_id_fkey FOREIGN KEY (item_id) REFERENCES public.catalog_items(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: stock_settings stock_settings_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_settings
    ADD CONSTRAINT stock_settings_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: stock_transfer_lines stock_transfer_lines_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfer_lines
    ADD CONSTRAINT stock_transfer_lines_item_id_fkey FOREIGN KEY (item_id) REFERENCES public.catalog_items(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: stock_transfer_lines stock_transfer_lines_transfer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfer_lines
    ADD CONSTRAINT stock_transfer_lines_transfer_id_fkey FOREIGN KEY (transfer_id) REFERENCES public.stock_transfers(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: stock_transfers stock_transfers_from_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfers
    ADD CONSTRAINT stock_transfers_from_location_id_fkey FOREIGN KEY (from_location_id) REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: stock_transfers stock_transfers_to_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stock_transfers
    ADD CONSTRAINT stock_transfers_to_location_id_fkey FOREIGN KEY (to_location_id) REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: user_locations user_locations_location_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_locations
    ADD CONSTRAINT user_locations_location_id_fkey FOREIGN KEY (location_id) REFERENCES public.locations(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: user_locations user_locations_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.user_locations
    ADD CONSTRAINT user_locations_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: vehicles vehicles_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.vehicles
    ADD CONSTRAINT vehicles_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict MJ1UWLtpvY3NWF8riCKRL4PBSTH4MpH8tREnd8JoFjgyV7ccELgm4NXBOze2Q9d

