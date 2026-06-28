--
-- PostgreSQL database dump
--

\restrict xrAPhrlbLQ0N6MWcsuYEw3aUCManPh27vKQdSESeaxgWyVOcZPUiRpFIlIymtED

-- Dumped from database version 18.1
-- Dumped by pg_dump version 18.1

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

--
-- Name: bloquear_operacion_directa_inteligente(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.bloquear_operacion_directa_inteligente() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    -- PERMITIR operaciones desde la aplicación (liceo_app)
    -- BLOQUEAR operaciones desde cualquier otro usuario (pgAdmin, psql, etc.)
    IF current_user != 'liceo_app' THEN
        RAISE EXCEPTION 'Operación directa en % bloqueada. Use la aplicación web.', TG_TABLE_NAME;
    END IF;
    
    -- Si el usuario es liceo_app, permitir la operación
    RETURN COALESCE(NEW, OLD);
END;
$$;


ALTER FUNCTION public.bloquear_operacion_directa_inteligente() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: alumnos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.alumnos (
    id_alumno integer NOT NULL,
    id_representante integer NOT NULL,
    parentesco character varying(30) DEFAULT 'Padre/Madre'::character varying,
    nombres character varying(50) NOT NULL,
    apellidos character varying(50) NOT NULL,
    cedula_alumno character varying(11) NOT NULL,
    email character varying(40) NOT NULL,
    telefono character varying(15) NOT NULL,
    genero character varying(15) NOT NULL,
    fecha_de_nacimiento date NOT NULL,
    peso character varying(20) NOT NULL,
    altura character varying(20) NOT NULL,
    talla character varying(20) NOT NULL,
    direccion character varying(70) NOT NULL,
    grado character varying(15) NOT NULL,
    etnia character varying(30) NOT NULL,
    discapacidad character varying(30) NOT NULL,
    fecha_de_ingreso date NOT NULL,
    nacionalidad character varying(30) NOT NULL,
    estado_donde_nacio character varying(15) NOT NULL,
    municipio_donde_nacio character varying(40) NOT NULL,
    estado_donde_vive_actualmente character varying(15) NOT NULL,
    municipio_donde_vive_actualmente character varying(40) NOT NULL,
    foto character varying(20) NOT NULL,
    promedio numeric(4,2) DEFAULT 0.00
);


ALTER TABLE public.alumnos OWNER TO postgres;

--
-- Name: alumnos_id_alumno_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.alumnos_id_alumno_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.alumnos_id_alumno_seq OWNER TO postgres;

--
-- Name: alumnos_id_alumno_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.alumnos_id_alumno_seq OWNED BY public.alumnos.id_alumno;


--
-- Name: bitacora; Type: TABLE; Schema: public; Owner: liceo_app
--

CREATE TABLE public.bitacora (
    id bigint NOT NULL,
    usuario character varying(255),
    rol character varying(255),
    accion character varying(255) NOT NULL,
    modulo character varying(255) NOT NULL,
    detalles text,
    ip_address character varying(255),
    user_agent text,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.bitacora OWNER TO liceo_app;

--
-- Name: bitacora_id_seq; Type: SEQUENCE; Schema: public; Owner: liceo_app
--

CREATE SEQUENCE public.bitacora_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bitacora_id_seq OWNER TO liceo_app;

--
-- Name: bitacora_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: liceo_app
--

ALTER SEQUENCE public.bitacora_id_seq OWNED BY public.bitacora.id;


--
-- Name: cache; Type: TABLE; Schema: public; Owner: liceo_app
--

CREATE TABLE public.cache (
    key character varying(255) NOT NULL,
    value text NOT NULL,
    expiration integer NOT NULL
);


ALTER TABLE public.cache OWNER TO liceo_app;

--
-- Name: cache_locks; Type: TABLE; Schema: public; Owner: liceo_app
--

CREATE TABLE public.cache_locks (
    key character varying(255) NOT NULL,
    owner character varying(255) NOT NULL,
    expiration integer NOT NULL
);


ALTER TABLE public.cache_locks OWNER TO liceo_app;

--
-- Name: docentes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.docentes (
    id_docente integer NOT NULL,
    nombres character varying(50) NOT NULL,
    apellidos character varying(50) NOT NULL,
    cedula character varying(15) NOT NULL,
    materias text,
    foto character varying(50) DEFAULT 'default_docente.png'::character varying,
    activo boolean DEFAULT true
);


ALTER TABLE public.docentes OWNER TO postgres;

--
-- Name: docentes_id_docente_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.docentes_id_docente_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.docentes_id_docente_seq OWNER TO postgres;

--
-- Name: docentes_id_docente_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.docentes_id_docente_seq OWNED BY public.docentes.id_docente;


--
-- Name: failed_jobs; Type: TABLE; Schema: public; Owner: liceo_app
--

CREATE TABLE public.failed_jobs (
    id bigint NOT NULL,
    uuid character varying(255) NOT NULL,
    connection text NOT NULL,
    queue text NOT NULL,
    payload text NOT NULL,
    exception text NOT NULL,
    failed_at timestamp(0) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.failed_jobs OWNER TO liceo_app;

--
-- Name: failed_jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: liceo_app
--

CREATE SEQUENCE public.failed_jobs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.failed_jobs_id_seq OWNER TO liceo_app;

--
-- Name: failed_jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: liceo_app
--

ALTER SEQUENCE public.failed_jobs_id_seq OWNED BY public.failed_jobs.id;


--
-- Name: horarios; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.horarios (
    id_horario integer NOT NULL,
    dia_semana character varying(10) NOT NULL,
    hora_inicio time without time zone NOT NULL,
    hora_fin time without time zone NOT NULL,
    materia character varying(100) NOT NULL,
    grado character varying(20) NOT NULL,
    profesor character varying(100) NOT NULL,
    aula character varying(50) NOT NULL,
    periodo_academico character varying(20) DEFAULT '2025-2026'::character varying,
    creado_en timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT horarios_dia_semana_check CHECK (((dia_semana)::text = ANY ((ARRAY['LUNES'::character varying, 'MARTES'::character varying, 'MIÉRCOLES'::character varying, 'JUEVES'::character varying, 'VIERNES'::character varying])::text[])))
);


ALTER TABLE public.horarios OWNER TO postgres;

--
-- Name: horarios_id_horario_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.horarios_id_horario_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.horarios_id_horario_seq OWNER TO postgres;

--
-- Name: horarios_id_horario_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.horarios_id_horario_seq OWNED BY public.horarios.id_horario;


--
-- Name: job_batches; Type: TABLE; Schema: public; Owner: liceo_app
--

CREATE TABLE public.job_batches (
    id character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    total_jobs integer NOT NULL,
    pending_jobs integer NOT NULL,
    failed_jobs integer NOT NULL,
    failed_job_ids text NOT NULL,
    options text,
    cancelled_at integer,
    created_at integer NOT NULL,
    finished_at integer
);


ALTER TABLE public.job_batches OWNER TO liceo_app;

--
-- Name: jobs; Type: TABLE; Schema: public; Owner: liceo_app
--

CREATE TABLE public.jobs (
    id bigint NOT NULL,
    queue character varying(255) NOT NULL,
    payload text NOT NULL,
    attempts smallint NOT NULL,
    reserved_at integer,
    available_at integer NOT NULL,
    created_at integer NOT NULL
);


ALTER TABLE public.jobs OWNER TO liceo_app;

--
-- Name: jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: liceo_app
--

CREATE SEQUENCE public.jobs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.jobs_id_seq OWNER TO liceo_app;

--
-- Name: jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: liceo_app
--

ALTER SEQUENCE public.jobs_id_seq OWNED BY public.jobs.id;


--
-- Name: migrations; Type: TABLE; Schema: public; Owner: liceo_app
--

CREATE TABLE public.migrations (
    id integer NOT NULL,
    migration character varying(255) NOT NULL,
    batch integer NOT NULL
);


ALTER TABLE public.migrations OWNER TO liceo_app;

--
-- Name: migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: liceo_app
--

CREATE SEQUENCE public.migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.migrations_id_seq OWNER TO liceo_app;

--
-- Name: migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: liceo_app
--

ALTER SEQUENCE public.migrations_id_seq OWNED BY public.migrations.id;


--
-- Name: password_reset_tokens; Type: TABLE; Schema: public; Owner: liceo_app
--

CREATE TABLE public.password_reset_tokens (
    email character varying(255) NOT NULL,
    token character varying(255) NOT NULL,
    created_at timestamp(0) without time zone
);


ALTER TABLE public.password_reset_tokens OWNER TO liceo_app;

--
-- Name: permisos; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.permisos (
    id_permiso integer NOT NULL,
    nombre_permiso character varying(50) NOT NULL,
    descripcion character varying(100)
);


ALTER TABLE public.permisos OWNER TO postgres;

--
-- Name: permisos_id_permiso_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.permisos_id_permiso_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.permisos_id_permiso_seq OWNER TO postgres;

--
-- Name: permisos_id_permiso_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.permisos_id_permiso_seq OWNED BY public.permisos.id_permiso;


--
-- Name: personal_access_tokens; Type: TABLE; Schema: public; Owner: liceo_app
--

CREATE TABLE public.personal_access_tokens (
    id bigint NOT NULL,
    tokenable_type character varying(255) NOT NULL,
    tokenable_id bigint NOT NULL,
    name text NOT NULL,
    token character varying(64) NOT NULL,
    abilities text,
    last_used_at timestamp(0) without time zone,
    expires_at timestamp(0) without time zone,
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone
);


ALTER TABLE public.personal_access_tokens OWNER TO liceo_app;

--
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: liceo_app
--

CREATE SEQUENCE public.personal_access_tokens_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.personal_access_tokens_id_seq OWNER TO liceo_app;

--
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: liceo_app
--

ALTER SEQUENCE public.personal_access_tokens_id_seq OWNED BY public.personal_access_tokens.id;


--
-- Name: representantes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.representantes (
    id_representante integer NOT NULL,
    nombre character varying(40) NOT NULL,
    apellido character varying(50) NOT NULL,
    cedula_representante character varying(10) NOT NULL,
    email_representante character varying(40) NOT NULL,
    telefono_representante character varying(15) NOT NULL,
    genero_representante character varying(15) NOT NULL,
    fecha_de_nacimiento_representante date NOT NULL,
    direccion_representante character varying(60) NOT NULL,
    nacionalidad_representante character varying(30) NOT NULL,
    foto_representante character varying(20) NOT NULL
);


ALTER TABLE public.representantes OWNER TO postgres;

--
-- Name: representantes_id_representante_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.representantes_id_representante_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.representantes_id_representante_seq OWNER TO postgres;

--
-- Name: representantes_id_representante_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.representantes_id_representante_seq OWNED BY public.representantes.id_representante;


--
-- Name: rol_permiso; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.rol_permiso (
    id_rol integer NOT NULL,
    id_permiso integer NOT NULL
);


ALTER TABLE public.rol_permiso OWNER TO postgres;

--
-- Name: roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.roles (
    id_rol integer NOT NULL,
    nombre_rol character varying(20) NOT NULL,
    descripcion character varying(100)
);


ALTER TABLE public.roles OWNER TO postgres;

--
-- Name: roles_id_rol_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.roles_id_rol_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.roles_id_rol_seq OWNER TO postgres;

--
-- Name: roles_id_rol_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.roles_id_rol_seq OWNED BY public.roles.id_rol;


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: liceo_app
--

CREATE TABLE public.sessions (
    id character varying(255) NOT NULL,
    user_id bigint,
    ip_address character varying(45),
    user_agent text,
    payload text NOT NULL,
    last_activity integer NOT NULL
);


ALTER TABLE public.sessions OWNER TO liceo_app;

--
-- Name: users; Type: TABLE; Schema: public; Owner: liceo_app
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    email_verified_at timestamp(0) without time zone,
    password character varying(255) NOT NULL,
    remember_token character varying(100),
    created_at timestamp(0) without time zone,
    updated_at timestamp(0) without time zone,
    intentos_fallidos integer DEFAULT 0 NOT NULL,
    bloqueado_hasta timestamp(0) without time zone,
    bloqueo_permanente boolean DEFAULT false NOT NULL
);


ALTER TABLE public.users OWNER TO liceo_app;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: liceo_app
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO liceo_app;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: liceo_app
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: usuario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.usuario (
    id integer NOT NULL,
    nombre_usuario character varying(20) NOT NULL,
    "contraseña" character varying(255) NOT NULL,
    id_rol integer NOT NULL
);


ALTER TABLE public.usuario OWNER TO postgres;

--
-- Name: usuario_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.usuario_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.usuario_id_seq OWNER TO postgres;

--
-- Name: usuario_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.usuario_id_seq OWNED BY public.usuario.id;


--
-- Name: alumnos id_alumno; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alumnos ALTER COLUMN id_alumno SET DEFAULT nextval('public.alumnos_id_alumno_seq'::regclass);


--
-- Name: bitacora id; Type: DEFAULT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.bitacora ALTER COLUMN id SET DEFAULT nextval('public.bitacora_id_seq'::regclass);


--
-- Name: docentes id_docente; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.docentes ALTER COLUMN id_docente SET DEFAULT nextval('public.docentes_id_docente_seq'::regclass);


--
-- Name: failed_jobs id; Type: DEFAULT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.failed_jobs ALTER COLUMN id SET DEFAULT nextval('public.failed_jobs_id_seq'::regclass);


--
-- Name: horarios id_horario; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.horarios ALTER COLUMN id_horario SET DEFAULT nextval('public.horarios_id_horario_seq'::regclass);


--
-- Name: jobs id; Type: DEFAULT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.jobs ALTER COLUMN id SET DEFAULT nextval('public.jobs_id_seq'::regclass);


--
-- Name: migrations id; Type: DEFAULT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.migrations ALTER COLUMN id SET DEFAULT nextval('public.migrations_id_seq'::regclass);


--
-- Name: permisos id_permiso; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.permisos ALTER COLUMN id_permiso SET DEFAULT nextval('public.permisos_id_permiso_seq'::regclass);


--
-- Name: personal_access_tokens id; Type: DEFAULT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.personal_access_tokens ALTER COLUMN id SET DEFAULT nextval('public.personal_access_tokens_id_seq'::regclass);


--
-- Name: representantes id_representante; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.representantes ALTER COLUMN id_representante SET DEFAULT nextval('public.representantes_id_representante_seq'::regclass);


--
-- Name: roles id_rol; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles ALTER COLUMN id_rol SET DEFAULT nextval('public.roles_id_rol_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: usuario id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario ALTER COLUMN id SET DEFAULT nextval('public.usuario_id_seq'::regclass);


--
-- Data for Name: alumnos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.alumnos (id_alumno, id_representante, parentesco, nombres, apellidos, cedula_alumno, email, telefono, genero, fecha_de_nacimiento, peso, altura, talla, direccion, grado, etnia, discapacidad, fecha_de_ingreso, nacionalidad, estado_donde_nacio, municipio_donde_nacio, estado_donde_vive_actualmente, municipio_donde_vive_actualmente, foto, promedio) FROM stdin;
52	17	Padre/Madre	María Antonia	Layet	32958475	maria@gmail.com	04229384934	Femenino	2008-06-12	68Kg	1.65 metros	M	San Isidro	6to B	Ninguna	Ninguna	2020-07-20	Venezolano	Zulia	Maracaibo	Zulia	Maracaibo	692f4a1927a6a.jpg	16.15
54	15	Padre/Madre	Rafael	Ortíz González	30206384	rafael02112002@gmail.com	04223948374	Masculino	2002-11-02	50Kg	1.70 metros	S	Curva de Molina	5to B	Wayuu	Ninguna	2019-10-16	Venezolano	Zulia	Maracaibo	Zulia	Maracaibo	692f4cbf9ce5e.jpg	18.67
49	6	Padre/Madre	Mervin de Jesús	Fernández Morales	34699845	mervinjesusmorales@hotmail.com	04124736193	Masculino	2004-12-07	80Kg	1.79 metros	L	La Concepción	6to B	Ninguna	Ninguna	2019-09-18	Venezolano	Zulia	Maracaibo	Zulia	Jesús Enrique Lossada	692e56caae516.jpg	19.11
\.


--
-- Data for Name: bitacora; Type: TABLE DATA; Schema: public; Owner: liceo_app
--

COPY public.bitacora (id, usuario, rol, accion, modulo, detalles, ip_address, user_agent, created_at, updated_at) FROM stdin;
1	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-10 23:39:45	2025-12-10 23:39:45
2	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-10 23:40:55	2025-12-10 23:40:55
3	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-10 23:47:34	2025-12-10 23:47:34
4	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-10 23:56:30	2025-12-10 23:56:30
5	mervin07	director(a)	Cambio de Rol	Usuarios	Se cambió el rol de admin a directivo	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 00:01:23	2025-12-11 00:01:23
6	mervin07	director(a)	Cambio de Rol	Usuarios	Usuario afectado: 'diego02'. Se cambió el rol de 'directivo' a 'secretaria'.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 00:06:45	2025-12-11 00:06:45
7	Invitado/Sistema	N/A	Editar	Alumnos	Se actualizó al alumno: Jhon Javier Vargas Soto (C.I: 29875468)	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 00:07:15	2025-12-11 00:07:15
8	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 00:09:21	2025-12-11 00:09:21
9	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 00:32:32	2025-12-11 00:32:32
10	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 00:33:39	2025-12-11 00:33:39
11	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 14:50:55	2025-12-11 14:50:55
12	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 14:51:06	2025-12-11 14:51:06
13	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 14:51:19	2025-12-11 14:51:19
14	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 14:51:23	2025-12-11 14:51:23
15	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 14:53:40	2025-12-11 14:53:40
16	mervin07	director(a)	Eliminar Usuario	Usuarios	Se eliminó al usuario 'admin'	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 14:54:10	2025-12-11 14:54:10
17	mervin07	director(a)	Cambio de Rol	Usuarios	Usuario afectado: 'diego02'. Se cambió el rol de 'secretaria' a 'directivo'.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 14:54:15	2025-12-11 14:54:15
18	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 14:54:24	2025-12-11 14:54:24
19	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 14:54:29	2025-12-11 14:54:29
20	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 14:54:38	2025-12-11 14:54:38
21	diego02	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 14:54:45	2025-12-11 14:54:45
22	diego02	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 14:55:09	2025-12-11 14:55:09
23	diego02	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:01:21	2025-12-11 15:01:21
24	diego02	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:01:26	2025-12-11 15:01:26
25	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:01:31	2025-12-11 15:01:31
26	mervin07	director(a)	Permisos	Usuarios	Se actualizaron los permisos del rol directivo	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:01:45	2025-12-11 15:01:45
27	mervin07	director(a)	Permisos	Usuarios	Se actualizaron los permisos del rol directivo	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:01:52	2025-12-11 15:01:52
28	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:02:10	2025-12-11 15:02:10
29	diego02	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:02:17	2025-12-11 15:02:17
30	diego02	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:02:43	2025-12-11 15:02:43
31	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:02:48	2025-12-11 15:02:48
32	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:02:53	2025-12-11 15:02:53
33	diego02	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:02:59	2025-12-11 15:02:59
34	diego02	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:05:54	2025-12-11 15:05:54
35	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:06:03	2025-12-11 15:06:03
36	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:06:06	2025-12-11 15:06:06
37	diego02	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:06:10	2025-12-11 15:06:10
38	diego02	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:08:36	2025-12-11 15:08:36
39	diego02	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:08:44	2025-12-11 15:08:44
40	diego02	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:08:52	2025-12-11 15:08:52
41	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:24:07	2025-12-11 15:24:07
42	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:24:37	2025-12-11 15:24:37
43	diego02	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:27:11	2025-12-11 15:27:11
44	diego02	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:28:01	2025-12-11 15:28:01
45	diego02	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:30:51	2025-12-11 15:30:51
46	diego02	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:30:56	2025-12-11 15:30:56
47	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:46:21	2025-12-11 15:46:21
48	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:46:31	2025-12-11 15:46:31
49	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:48:04	2025-12-11 15:48:04
50	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:48:08	2025-12-11 15:48:08
51	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:53:08	2025-12-11 15:53:08
52	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:53:14	2025-12-11 15:53:14
53	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:53:42	2025-12-11 15:53:42
54	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 15:53:50	2025-12-11 15:53:50
55	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:01:39	2025-12-11 16:01:39
56	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:01:45	2025-12-11 16:01:45
57	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:01:48	2025-12-11 16:01:48
58	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:01:52	2025-12-11 16:01:52
59	diego02	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:01:55	2025-12-11 16:01:55
60	diego02	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:02:05	2025-12-11 16:02:05
61	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:02:25	2025-12-11 16:02:25
62	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:28:06	2025-12-11 16:28:06
63	mervin07	director(a)	Editar	Alumnos	Se actualizó al alumno: María Layet (C.I: 32958475)	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:28:19	2025-12-11 16:28:19
64	mervin07	director(a)	Editar	Horarios	Se modificó clase de Matemática (1ro A) para el LUNES	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:29:07	2025-12-11 16:29:07
65	mervin07	director(a)	Editar	Docentes	Se actualizaron datos del docente Mervis de Jesús Fernández	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:29:47	2025-12-11 16:29:47
66	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:32:58	2025-12-11 16:32:58
67	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:33:04	2025-12-11 16:33:04
68	mervin07	director(a)	Crear	Alumnos	Se inscribió al alumno: Mauricio León en grado 3ro A	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:37:09	2025-12-11 16:37:09
69	mervin07	director(a)	Eliminar	Alumnos	Se eliminó el expediente de: Mauricio León (C.I: 33456543)	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:37:28	2025-12-11 16:37:28
70	mervin07	director(a)	Editar	Representantes	Actualización de datos: Diego Andrés Díaz de los Angeles (C.I: 35958675)	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:45:53	2025-12-11 16:45:53
71	mervin07	director(a)	Eliminar	Representantes	Se eliminó al representante: Diego Andrés Díaz de los Angeles	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:46:26	2025-12-11 16:46:26
72	mervin07	director(a)	Eliminar Usuario	Usuarios	Se eliminó a: admin	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:48:20	2025-12-11 16:48:20
73	mervin07	director(a)	Crear Usuario	Usuarios	Se creó el usuario 'deivig32' con rol secretaria	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:48:30	2025-12-11 16:48:30
74	mervin07	director(a)	Generar Reporte (PDF)	Alumnos	El usuario descargó un reporte de Alumnos en formato PDF.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:55:42	2025-12-11 16:55:42
75	mervin07	director(a)	Generar Reporte (Excel)	Alumnos	El usuario descargó un reporte de Alumnos en formato Excel.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:55:47	2025-12-11 16:55:47
76	mervin07	director(a)	Generar Reporte (Excel)	Alumnos	El usuario descargó un reporte de Alumnos en formato Excel.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:55:52	2025-12-11 16:55:52
77	mervin07	director(a)	Generar Reporte (PDF)	Alumnos	El usuario descargó un reporte de Alumnos en formato PDF.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:55:56	2025-12-11 16:55:56
78	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 16:56:30	2025-12-11 16:56:30
79	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:35:52	2025-12-11 19:35:52
80	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:49:46	2025-12-11 19:49:46
81	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:52:18	2025-12-11 19:52:18
82	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:52:26	2025-12-11 19:52:26
83	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:52:36	2025-12-11 19:52:36
84	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:52:50	2025-12-11 19:52:50
85	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:52:55	2025-12-11 19:52:55
86	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:53:00	2025-12-11 19:53:00
87	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 20:02:15	2025-12-11 20:02:15
88	mervin07	director(a)	Generar Respaldo	Seguridad	Se descargó copia de seguridad: respaldo_liceo_2025-12-11_20-02-23.sql	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 20:02:23	2025-12-11 20:02:23
89	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 20:15:52	2025-12-11 20:15:52
90	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 20:57:03	2025-12-11 20:57:03
91	mervin07	director(a)	Generar Reporte (Firmado)	Alumnos	Se generó un reporte oficial PDF con firma digital.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:08:45	2025-12-11 21:08:45
92	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:24:58	2025-12-11 21:24:58
93	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:25:14	2025-12-11 21:25:14
94	mervin07	director(a)	Generar Reporte (Firmado)	Alumnos	Se generó un reporte oficial PDF con firma digital.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:25:20	2025-12-11 21:25:20
95	mervin07	director(a)	Generar Reporte (Firmado)	Alumnos	Se generó un reporte oficial PDF con firma digital.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:28:16	2025-12-11 21:28:16
96	mervin07	director(a)	Generar Reporte (PDF)	Alumnos	El usuario descargó un reporte de Alumnos en formato PDF.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:28:25	2025-12-11 21:28:25
97	mervin07	director(a)	Generar Reporte (Firmado)	Alumnos	Se generó un reporte oficial PDF con firma digital.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:29:30	2025-12-11 21:29:30
98	mervin07	director(a)	Generar Reporte (Firmado)	Alumnos	Se generó un reporte oficial PDF con firma digital.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:29:59	2025-12-11 21:29:59
99	mervin07	director(a)	Generar Reporte (Firmado)	Alumnos	Se generó un reporte oficial PDF con firma digital.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:30:12	2025-12-11 21:30:12
100	mervin07	director(a)	Generar Reporte (Firmado)	Alumnos	Se generó un reporte oficial PDF con firma digital.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:30:27	2025-12-11 21:30:27
101	mervin07	director(a)	Generar Reporte (Firmado)	Alumnos	Se generó un reporte oficial PDF con firma digital.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:32:25	2025-12-11 21:32:25
102	mervin07	director(a)	Generar Reporte (Firmado)	Alumnos	Se generó un reporte oficial PDF con firma digital.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 17:36:17	2025-12-11 17:36:17
103	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:43:27	2025-12-11 21:43:27
104	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:43:33	2025-12-11 21:43:33
105	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:48:56	2025-12-11 21:48:56
106	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 21:49:04	2025-12-11 21:49:04
107	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:10:18	2025-12-11 22:10:18
108	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:23:03	2025-12-11 22:23:03
109	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:23:52	2025-12-11 22:23:52
110	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:28:34	2025-12-11 22:28:34
111	mervin07	director(a)	Crear	Alumnos	Se inscribió al alumno: Mervin Fernandez en grado 3ro A	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:29:34	2025-12-11 22:29:34
112	mervin07	director(a)	Editar	Alumnos	Se actualizó al alumno: Mervin Fernandez (C.I: 32958477)	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:29:47	2025-12-11 22:29:47
113	mervin07	director(a)	Eliminar	Alumnos	Se eliminó el expediente de: Mervin Fernandez (C.I: 32958477)	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:29:54	2025-12-11 22:29:54
114	mervin07	director(a)	Generar Reporte (Excel)	Alumnos	El usuario descargó un reporte de Alumnos en formato Excel.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:30:06	2025-12-11 22:30:06
115	mervin07	director(a)	Generar Reporte (Firmado)	Alumnos	Se generó un reporte oficial PDF con firma digital.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 18:30:14	2025-12-11 18:30:14
116	mervin07	director(a)	Generar Reporte (PDF)	Alumnos	El usuario descargó un reporte de Alumnos en formato PDF.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:30:31	2025-12-11 22:30:31
117	mervin07	director(a)	Generar Reporte (PDF)	Alumnos	El usuario descargó un reporte de Alumnos en formato PDF.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:30:31	2025-12-11 22:30:31
118	mervin07	director(a)	Generar Reporte (PDF)	Alumnos	El usuario descargó un reporte de Alumnos en formato PDF.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:30:32	2025-12-11 22:30:32
119	mervin07	director(a)	Crear	Alumnos	Se inscribió al alumno: Mervin Fernandez en grado 3ro B	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:35:24	2025-12-11 22:35:24
120	mervin07	director(a)	Eliminar	Alumnos	Se eliminó el expediente de: Mervin Fernandez (C.I: 36586949)	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:35:30	2025-12-11 22:35:30
121	mervin07	director(a)	Generar Reporte (Excel)	Alumnos	El usuario descargó un reporte de Alumnos en formato Excel.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:37:42	2025-12-11 22:37:42
122	mervin07	director(a)	Generar Reporte (PDF)	Alumnos	El usuario descargó un reporte de Alumnos en formato PDF.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:37:43	2025-12-11 22:37:43
123	mervin07	director(a)	Editar	Representantes	Actualización de datos: Mauricio Andrés León Briceño (C.I: 12987437)	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:38:40	2025-12-11 22:38:40
124	mervin07	director(a)	Eliminar	Representantes	Se eliminó al representante: Mauricio Andrés León Briceño	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:39:05	2025-12-11 22:39:05
125	mervin07	director(a)	Crear	Representantes	Nuevo representante: Mauricio Andrés León Briceño	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:41:00	2025-12-11 22:41:00
126	mervin07	director(a)	Editar	Horarios	Se modificó clase de Matemática (1ro A) para el LUNES	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:42:01	2025-12-11 22:42:01
127	mervin07	director(a)	Crear	Horarios	Se agregó clase de Telemática (2do C) con Ortíz González Rafael Arturo	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:43:17	2025-12-11 22:43:17
128	mervin07	director(a)	Crear	Horarios	Se agregó clase de Telemática (2do C) con Ortíz González Rafael Arturo	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:43:43	2025-12-11 22:43:43
129	mervin07	director(a)	Editar	Docentes	Se actualizaron datos del docente Mervis Jesús Fernández	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:45:51	2025-12-11 22:45:51
130	mervin07	director(a)	Eliminar	Docentes	Se eliminó al docente Mervis Jesús Fernández	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:46:10	2025-12-11 22:46:10
131	mervin07	director(a)	Editar	Horarios	Se modificó clase de Física (1ro B) para el MARTES	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:46:38	2025-12-11 22:46:38
132	mervin07	director(a)	Crear	Docentes	Se registró al docente Mervis Jesús Fernández (C.I: 13003960)	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:46:59	2025-12-11 22:46:59
133	mervin07	director(a)	Editar Usuario	Usuarios	Usuario: diego02. Rol pasó de directivo a secretaria	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:48:26	2025-12-11 22:48:26
134	mervin07	director(a)	Editar Usuario	Usuarios	Usuario: diego02. Rol pasó de secretaria a directivo	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:48:33	2025-12-11 22:48:33
135	mervin07	director(a)	Eliminar Usuario	Usuarios	Se eliminó a: deivig32	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:48:38	2025-12-11 22:48:38
136	mervin07	director(a)	Crear Usuario	Usuarios	Se creó el usuario 'deivig32' con rol secretaria	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:49:02	2025-12-11 22:49:02
137	mervin07	director(a)	Generar Respaldo	Seguridad	Se descargó copia de seguridad: respaldo_liceo_2025-12-11_22-49-10.sql	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:49:11	2025-12-11 22:49:11
138	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 22:55:44	2025-12-11 22:55:44
139	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte oficial de promedios.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 18:57:18	2025-12-11 18:57:18
140	mervin07	director(a)	Generar Reporte (Firmado)	Representantes	Se generó listado de vinculación firmado.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 18:57:38	2025-12-11 18:57:38
141	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte oficial de promedios.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 18:58:47	2025-12-11 18:58:47
142	mervin07	director(a)	Generar Reporte (Firmado)	Representantes	Se generó listado de vinculación firmado.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:02:24	2025-12-11 19:02:24
143	mervin07	director(a)	Generar Reporte (Firmado)	Representantes	Se generó listado de vinculación firmado.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:03:19	2025-12-11 19:03:19
144	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte oficial de promedios.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:05:12	2025-12-11 19:05:12
145	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte oficial de promedios.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:05:33	2025-12-11 19:05:33
146	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte oficial de promedios.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:06:05	2025-12-11 19:06:05
147	mervin07	director(a)	Generar Reporte (Firmado)	Representantes	Se generó listado de vinculación firmado.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:06:47	2025-12-11 19:06:47
148	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 23:20:33	2025-12-11 23:20:33
149	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte filtrado por general.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:20:40	2025-12-11 19:20:40
150	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte filtrado por genero.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:20:54	2025-12-11 19:20:54
151	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte filtrado por genero.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:21:28	2025-12-11 19:21:28
152	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte filtrado por anio.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:21:37	2025-12-11 19:21:37
153	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte filtrado por anio.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:25:20	2025-12-11 19:25:20
154	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte filtrado por seccion.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:25:38	2025-12-11 19:25:38
155	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte filtrado por general.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:27:02	2025-12-11 19:27:02
156	mervin07	director(a)	Generar Reporte (Firmado)	Representantes	Se generó listado de vinculación firmado.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:27:12	2025-12-11 19:27:12
157	mervin07	director(a)	Generar Reporte (PDF)	Alumnos	El usuario descargó un reporte de Alumnos en formato PDF.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 23:27:47	2025-12-11 23:27:47
158	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte filtrado por general.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 19:29:38	2025-12-11 19:29:38
159	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-11 23:56:39	2025-12-11 23:56:39
160	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-12 16:16:46	2025-12-12 16:16:46
161	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-12 16:40:06	2025-12-12 16:40:06
162	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-12 16:42:38	2025-12-12 16:42:38
163	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-12 22:23:55	2025-12-12 22:23:55
164	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-12 22:24:42	2025-12-12 22:24:42
165	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-12 22:28:28	2025-12-12 22:28:28
166	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-12 22:38:05	2025-12-12 22:38:05
167	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-12 22:54:16	2025-12-12 22:54:16
168	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-12 23:34:16	2025-12-12 23:34:16
169	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-12 23:51:48	2025-12-12 23:51:48
202	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 19:55:49	2025-12-22 19:55:49
203	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 19:55:54	2025-12-22 19:55:54
204	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.118	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36	2025-12-22 20:10:58	2025-12-22 20:10:58
205	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.118	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 20:11:25	2025-12-22 20:11:25
206	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.128	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36	2025-12-22 20:20:37	2025-12-22 20:20:37
207	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 21:07:36	2025-12-22 21:07:36
208	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 21:07:48	2025-12-22 21:07:48
209	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 21:39:24	2025-12-22 21:39:24
210	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.118	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 21:53:26	2025-12-22 21:53:26
211	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 21:53:47	2025-12-22 21:53:47
212	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.118	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 21:53:50	2025-12-22 21:53:50
213	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 22:47:44	2025-12-22 22:47:44
214	mervin07	director(a)	Editar Usuario	Usuarios	Usuario: diego02. Rol pasó de directivo a directivo	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 22:48:04	2025-12-22 22:48:04
215	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 22:48:10	2025-12-22 22:48:10
216	diego02	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 23:01:46	2025-12-22 23:01:46
217	diego02	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 23:02:08	2025-12-22 23:02:08
218	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 23:02:13	2025-12-22 23:02:13
219	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 23:02:32	2025-12-22 23:02:32
220	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 23:24:02	2025-12-22 23:24:02
221	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-22 23:24:18	2025-12-22 23:24:18
222	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-23 19:12:20	2025-12-23 19:12:20
223	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-23 19:12:36	2025-12-23 19:12:36
224	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:55:18	2025-12-26 13:55:18
225	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:56:05	2025-12-26 13:56:05
226	diego02	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:56:09	2025-12-26 13:56:09
227	diego02	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:56:15	2025-12-26 13:56:15
228	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:56:22	2025-12-26 13:56:22
229	mervin07	director(a)	Editar Usuario	Usuarios	Usuario: deivig32. Rol pasó de secretaria a secretaria	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:56:52	2025-12-26 13:56:52
230	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:57:05	2025-12-26 13:57:05
231	deivig32	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:57:10	2025-12-26 13:57:10
232	deivig32	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:57:19	2025-12-26 13:57:19
233	deivig32	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:57:27	2025-12-26 13:57:27
234	deivig32	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:57:50	2025-12-26 13:57:50
235	deivig32	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:58:04	2025-12-26 13:58:04
236	deivig32	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:58:20	2025-12-26 13:58:20
237	deivig32	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 13:59:09	2025-12-26 13:59:09
238	deivig32	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 14:02:02	2025-12-26 14:02:02
239	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 14:04:00	2025-12-26 14:04:00
240	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 14:04:04	2025-12-26 14:04:04
241	diego02	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 14:04:08	2025-12-26 14:04:08
242	diego02	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 14:04:14	2025-12-26 14:04:14
243	deivig32	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 14:04:19	2025-12-26 14:04:19
244	deivig32	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 14:04:31	2025-12-26 14:04:31
245	diego02	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 14:04:34	2025-12-26 14:04:34
246	diego02	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 14:05:05	2025-12-26 14:05:05
247	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 14:12:40	2025-12-26 14:12:40
248	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.127	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-26 14:12:57	2025-12-26 14:12:57
249	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-27 15:05:17	2025-12-27 15:05:17
250	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2025-12-27 15:05:44	2025-12-27 15:05:44
251	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-05 20:14:50	2026-01-05 20:14:50
252	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-05 20:14:58	2026-01-05 20:14:58
253	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-09 23:40:45	2026-01-09 23:40:45
254	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-09 23:42:27	2026-01-09 23:42:27
255	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-09 23:47:44	2026-01-09 23:47:44
256	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-09 23:48:26	2026-01-09 23:48:26
257	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.128	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-09 23:49:02	2026-01-09 23:49:02
258	mervin07	director(a)	Eliminar	Alumnos	Se eliminó el expediente de: Jhon Javier Vargas Soto (C.I: 29875468)	192.168.1.128	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-09 23:50:00	2026-01-09 23:50:00
259	mervin07	director(a)	Eliminar	Representantes	Se eliminó al representante: Jhon  Vargas	192.168.1.128	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-09 23:50:45	2026-01-09 23:50:45
260	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.128	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-09 23:51:01	2026-01-09 23:51:01
261	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-09 23:51:12	2026-01-09 23:51:12
262	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 15:54:37	2026-01-13 15:54:37
263	mervin07	director(a)	Generar Respaldo	Seguridad	Se descargó copia de seguridad: respaldo_liceo_2026-01-13_15-58-16.sql	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 15:58:17	2026-01-13 15:58:17
264	mervin07	director(a)	Generar Reporte (Firmado)	Alumnos	Se generó un reporte oficial PDF con firma digital.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 12:06:50	2026-01-13 12:06:50
265	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	127.0.0.1	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 16:14:25	2026-01-13 16:14:25
266	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:24:00	2026-01-13 22:24:00
267	mervin07	director(a)	Editar	Horarios	Se modificó clase de Telemática (1ro B) para el LUNES	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:25:20	2026-01-13 22:25:20
268	mervin07	director(a)	Editar	Horarios	Se modificó clase de Educación Física (1ro B) para el LUNES	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:26:12	2026-01-13 22:26:12
269	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: todo	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:39:35	2026-01-13 22:39:35
270	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: todo	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:40:13	2026-01-13 22:40:13
271	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: todo	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:40:47	2026-01-13 22:40:47
272	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: 100	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:43:21	2026-01-13 22:43:21
273	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:45:13	2026-01-13 22:45:13
274	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:45:27	2026-01-13 22:45:27
275	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: semana	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:52:53	2026-01-13 22:52:53
276	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: semana	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:56:05	2026-01-13 22:56:05
277	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: semana	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:57:52	2026-01-13 22:57:52
278	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: semana	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:58:24	2026-01-13 22:58:24
279	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: todo	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:58:49	2026-01-13 22:58:49
280	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: todo	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 22:59:09	2026-01-13 22:59:09
281	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-13 23:02:28	2026-01-13 23:02:28
282	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-18 21:44:56	2026-01-18 21:44:56
283	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: 100	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-18 21:46:16	2026-01-18 21:46:16
284	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-18 21:46:24	2026-01-18 21:46:24
285	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-19 13:20:55	2026-01-19 13:20:55
286	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-19 13:21:51	2026-01-19 13:21:51
287	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-19 13:22:00	2026-01-19 13:22:00
288	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: todo	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-19 13:30:25	2026-01-19 13:30:25
289	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte filtrado por anio.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-19 09:46:17	2026-01-19 09:46:17
290	mervin07	director(a)	Generar Respaldo	Seguridad	Se descargó copia de seguridad: respaldo_liceo_2026-01-19_13-49-35.sql	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-19 13:49:36	2026-01-19 13:49:36
291	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-19 14:05:02	2026-01-19 14:05:02
292	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-19 14:05:40	2026-01-19 14:05:40
293	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-19 14:09:36	2026-01-19 14:09:36
294	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-19 14:11:00	2026-01-19 14:11:00
295	mervin07	director(a)	Editar	Alumnos	Se actualizó al alumno: María Layet (C.I: 32958475)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-19 14:14:01	2026-01-19 14:14:01
296	mervin07	director(a)	Editar	Alumnos	Se actualizó al alumno: Mervin Jesús Fernández Morales (C.I: 34699845)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-19 14:16:05	2026-01-19 14:16:05
297	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-19 14:23:10	2026-01-19 14:23:10
298	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 12:17:24	2026-01-22 12:17:24
299	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: todo	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 12:37:53	2026-01-22 12:37:53
300	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 12:49:47	2026-01-22 12:49:47
301	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 12:53:12	2026-01-22 12:53:12
302	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 12:53:20	2026-01-22 12:53:20
303	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 15:10:27	2026-01-22 15:10:27
304	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: todo	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 15:12:10	2026-01-22 15:12:10
305	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: todo	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 15:12:41	2026-01-22 15:12:41
306	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 15:14:42	2026-01-22 15:14:42
307	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:10:05	2026-01-22 22:10:05
308	mervin07	director(a)	Editar	Alumnos	Se actualizó al alumno: Rafael Arturo Ortíz González (C.I: 30206384)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:10:34	2026-01-22 22:10:34
309	mervin07	director(a)	Editar	Alumnos	Se actualizó al alumno: María Antonia Layet (C.I: 32958475)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:10:52	2026-01-22 22:10:52
310	mervin07	director(a)	Editar	Alumnos	Se actualizó al alumno: Mervin Jesús Fernández Morales (C.I: 34699845)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:11:19	2026-01-22 22:11:19
311	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:19:51	2026-01-22 22:19:51
312	mervin07	director(a)	Editar	Alumnos	Se actualizó al alumno: Rafael Arturo Ortíz González (C.I: 30206384)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:21:11	2026-01-22 22:21:11
313	mervin07	director(a)	Editar	Representantes	Actualización de datos: María Antonia Layet (C.I: 17647585)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:21:55	2026-01-22 22:21:55
314	mervin07	director(a)	Editar	Representantes	Actualización de datos: María Antonia Layet (C.I: 17647585)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:22:02	2026-01-22 22:22:02
315	mervin07	director(a)	Editar	Alumnos	Se actualizó al alumno: María Antonieta Layet (C.I: 32958475)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:22:27	2026-01-22 22:22:27
316	mervin07	director(a)	Editar	Alumnos	Se actualizó al alumno: Rafael Ortíz González (C.I: 30206384)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:24:21	2026-01-22 22:24:21
317	mervin07	director(a)	Editar	Alumnos	Se actualizó al alumno: Rafael Arturo Ortíz González (C.I: 30206384)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:24:38	2026-01-22 22:24:38
318	mervin07	director(a)	Editar	Alumnos	Movimiento rápido en expediente: 30206384	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:34:53	2026-01-22 22:34:53
319	mervin07	director(a)	Editar	Alumnos	Movimiento rápido en expediente: 32958475	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:35:24	2026-01-22 22:35:24
320	mervin07	director(a)	Editar	Alumnos	Movimiento rápido en expediente: 32958475	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:35:45	2026-01-22 22:35:45
321	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.118	Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Mobile Safari/537.36	2026-01-22 22:37:25	2026-01-22 22:37:25
322	mervin07	director(a)	Editar	Alumnos	Movimiento rápido en expediente: 30206384	192.168.1.118	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-22 22:37:44	2026-01-22 22:37:44
323	mervin07	director(a)	Editar	Alumnos	Movimiento rápido en expediente: 32958475	192.168.1.118	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-22 22:38:02	2026-01-22 22:38:02
324	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.118	Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-22 22:38:16	2026-01-22 22:38:16
325	mervin07	director(a)	Editar	Alumnos	Movimiento rápido en expediente: 32958475	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:38:37	2026-01-22 22:38:37
326	mervin07	director(a)	Editar	Alumnos	Editar alumno: 32958475	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:39:48	2026-01-22 22:39:48
327	mervin07	director(a)	Editar	Alumnos	Editar alumno: 30206384	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:40:17	2026-01-22 22:40:17
328	mervin07	director(a)	Editar	Alumnos	Editar alumno: 32958475	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:41:22	2026-01-22 22:41:22
329	mervin07	director(a)	Editar	Alumnos	Editar alumno: 32958475	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:41:49	2026-01-22 22:41:49
330	mervin07	director(a)	Editar	Representantes	Actualización de datos: María Layet (C.I: 17647585)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 22:46:19	2026-01-22 22:46:19
331	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 23:07:58	2026-01-22 23:07:58
332	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 00:14:47	2026-01-23 00:14:47
333	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 00:15:26	2026-01-23 00:15:26
334	mervin07	director(a)	Editar	Representantes	Actualización: María Antonia (C.I: 17647585)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 00:17:05	2026-01-23 00:17:05
335	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 00:27:49	2026-01-23 00:27:49
336	mervin07	director(a)	Editar	Representantes	Actualización: María (C.I: 17647585)	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 00:32:04	2026-01-23 00:32:04
337	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 00:41:34	2026-01-23 00:41:34
338	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 02:24:15	2026-01-23 02:24:15
339	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 02:49:45	2026-01-23 02:49:45
340	mervin07	director(a)	Editar	Horarios	Se modificó clase de Telemática (1ro C) para el LUNES	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 02:54:46	2026-01-23 02:54:46
341	mervin07	director(a)	Crear	Horarios	Se agregó clase de Electricidad (1ro A) con Fernández Mervis Jesús	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 02:58:43	2026-01-23 02:58:43
342	mervin07	director(a)	Editar	Horarios	Se modificó clase de Matemática...	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 03:10:31	2026-01-23 03:10:31
343	mervin07	director(a)	Editar	Horarios	Se modificó clase de Física...	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 03:10:43	2026-01-23 03:10:43
344	mervin07	director(a)	Editar	Docentes	Se actualizaron datos del docente Mauricio León	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 03:12:36	2026-01-23 03:12:36
345	mervin07	director(a)	Editar	Docentes	Se actualizaron datos del docente Mauricio León	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 03:12:45	2026-01-23 03:12:45
346	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte filtrado por genero.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-22 23:13:14	2026-01-22 23:13:14
347	mervin07	director(a)	Editar Usuario	Usuarios	Usuario: deivig32. Rol pasó de secretaria a directivo	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 03:13:38	2026-01-23 03:13:38
348	mervin07	director(a)	Permisos	Usuarios	Permisos actualizados para rol: secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 03:13:46	2026-01-23 03:13:46
349	mervin07	director(a)	Permisos	Usuarios	Permisos actualizados para rol: secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 03:13:54	2026-01-23 03:13:54
350	mervin07	director(a)	Generar Respaldo	Seguridad	Se descargó copia de seguridad: respaldo_liceo_2026-01-23_03-33-33.sql	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 03:33:34	2026-01-23 03:33:34
351	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 03:34:24	2026-01-23 03:34:24
352	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 03:40:09	2026-01-23 03:40:09
353	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 03:41:44	2026-01-23 03:41:44
354	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 14:09:45	2026-01-23 14:09:45
355	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 14:10:01	2026-01-23 14:10:01
356	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 14:10:06	2026-01-23 14:10:06
357	mervin07	director(a)	Editar	Alumnos	Editar alumno: 30206384	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 14:12:14	2026-01-23 14:12:14
358	mervin07	director(a)	Generar Reporte (Firmado)	Alumnos	Se generó un reporte oficial PDF con firma digital.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 10:12:24	2026-01-23 10:12:24
359	mervin07	director(a)	Crear	Horarios	Se agregó clase de Telemática...	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 14:15:32	2026-01-23 14:15:32
360	mervin07	director(a)	Generar Reporte (Firmado)	Promedios	Se generó reporte filtrado por genero.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 10:18:54	2026-01-23 10:18:54
361	mervin07	director(a)	Editar Usuario	Usuarios	Usuario: diego02. Rol pasó de directivo a secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 14:19:36	2026-01-23 14:19:36
362	mervin07	director(a)	Generar Reporte	Auditoría	Se generó un reporte de seguridad. Filtro: semana	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 14:21:32	2026-01-23 14:21:32
363	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 14:26:44	2026-01-23 14:26:44
364	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 15:20:35	2026-01-23 15:20:35
365	mervin07	director(a)	Generar Respaldo	Seguridad	Se descargó copia de seguridad: respaldo_liceo_2026-01-23_15-20-43.sql	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 15:20:44	2026-01-23 15:20:44
366	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 15:21:09	2026-01-23 15:21:09
367	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 19:42:28	2026-01-23 19:42:28
368	mervin07	director(a)	Editar Usuario	Usuarios	Usuario: diego02. Rol pasó de secretaria a secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 19:42:44	2026-01-23 19:42:44
369	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 19:42:52	2026-01-23 19:42:52
370	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	2026-01-23 19:42:58	2026-01-23 19:42:58
371	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:30:28	2026-01-24 19:30:28
372	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:30:32	2026-01-24 19:30:32
373	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:30:35	2026-01-24 19:30:35
374	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:31:24	2026-01-24 19:31:24
375	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:31:35	2026-01-24 19:31:35
376	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:31:40	2026-01-24 19:31:40
377	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:47:17	2026-01-24 19:47:17
378	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:49:34	2026-01-24 19:49:34
379	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:51:40	2026-01-24 19:51:40
380	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:52:00	2026-01-24 19:52:00
381	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:52:09	2026-01-24 19:52:09
382	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:53:58	2026-01-24 19:53:58
383	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:54:06	2026-01-24 19:54:06
384	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:54:53	2026-01-24 19:54:53
385	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:59:22	2026-01-24 19:59:22
386	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 19:59:35	2026-01-24 19:59:35
387	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:00:09	2026-01-24 20:00:09
388	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:02:56	2026-01-24 20:02:56
389	mervin07	director(a)	Generar Respaldo	Seguridad	Se descargó copia de seguridad: respaldo_liceo_2026-01-24_20-03-06.sql	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:03:07	2026-01-24 20:03:07
390	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:06:23	2026-01-24 20:06:23
391	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:06:47	2026-01-24 20:06:47
392	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:06:52	2026-01-24 20:06:52
393	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:06:57	2026-01-24 20:06:57
394	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:07:08	2026-01-24 20:07:08
395	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:10:51	2026-01-24 20:10:51
396	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:12:12	2026-01-24 20:12:12
397	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:12:43	2026-01-24 20:12:43
398	mervin07	director(a)	Permisos	Usuarios	Permisos actualizados para rol: secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:13:00	2026-01-24 20:13:00
399	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:13:07	2026-01-24 20:13:07
400	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:13:17	2026-01-24 20:13:17
401	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:13:21	2026-01-24 20:13:21
402	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:13:25	2026-01-24 20:13:25
403	mervin07	director(a)	Permisos	Usuarios	Permisos actualizados para rol: secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:13:38	2026-01-24 20:13:38
404	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:13:43	2026-01-24 20:13:43
405	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:13:46	2026-01-24 20:13:46
406	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:14:10	2026-01-24 20:14:10
407	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:14:14	2026-01-24 20:14:14
408	mervin07	director(a)	Permisos	Usuarios	Permisos actualizados para rol: secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:14:22	2026-01-24 20:14:22
409	mervin07	director(a)	Generar Respaldo	Seguridad	Se descargó copia de seguridad: respaldo_liceo_2026-01-24_20-15-18.sql	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:15:18	2026-01-24 20:15:18
410	mervin07	director(a)	Permisos	Usuarios	Permisos actualizados para rol: secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:18:22	2026-01-24 20:18:22
411	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:18:29	2026-01-24 20:18:29
412	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:18:39	2026-01-24 20:18:39
413	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:18:51	2026-01-24 20:18:51
414	mervin07	director(a)	Permisos	Usuarios	Permisos actualizados para rol: secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:19:02	2026-01-24 20:19:02
415	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:19:44	2026-01-24 20:19:44
416	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:19:57	2026-01-24 20:19:57
417	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:20:01	2026-01-24 20:20:01
418	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:20:05	2026-01-24 20:20:05
419	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:20:32	2026-01-24 20:20:32
420	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:23:10	2026-01-24 20:23:10
421	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:26:11	2026-01-24 20:26:11
422	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:26:21	2026-01-24 20:26:21
423	mervin07	director(a)	Generar Respaldo	Seguridad	Se descargó copia de seguridad: respaldo_liceo_2026-01-24_20-26-28.sql	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:26:28	2026-01-24 20:26:28
424	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:28:01	2026-01-24 20:28:01
425	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:31:11	2026-01-24 20:31:11
426	diego02	secretaria	Editar	Alumnos	Editar alumno: 34699845	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:31:41	2026-01-24 20:31:41
427	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:33:32	2026-01-24 20:33:32
428	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:33:40	2026-01-24 20:33:40
429	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:33:58	2026-01-24 20:33:58
430	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:34:09	2026-01-24 20:34:09
431	mervin07	director(a)	Generar Respaldo	Seguridad	Se descargó copia de seguridad: respaldo_liceo_2026-01-24_20-36-49.sql	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:36:50	2026-01-24 20:36:50
432	mervin07	director(a)	Permisos	Usuarios	Permisos actualizados para rol: secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:36:57	2026-01-24 20:36:57
433	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:37:01	2026-01-24 20:37:01
434	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:37:08	2026-01-24 20:37:08
435	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:37:24	2026-01-24 20:37:24
436	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:37:28	2026-01-24 20:37:28
437	mervin07	director(a)	Permisos	Usuarios	Permisos actualizados para rol: secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:37:37	2026-01-24 20:37:37
438	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:37:42	2026-01-24 20:37:42
439	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:37:45	2026-01-24 20:37:45
440	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:37:56	2026-01-24 20:37:56
441	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:38:17	2026-01-24 20:38:17
442	mervin07	director(a)	Crear Usuario	Usuarios	Se creó el usuario 'deivig' con rol secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:38:39	2026-01-24 20:38:39
443	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:38:43	2026-01-24 20:38:43
444	deivig	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:38:48	2026-01-24 20:38:48
445	deivig	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:40:28	2026-01-24 20:40:28
446	deivig	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:41:18	2026-01-24 20:41:18
447	deivig	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:41:22	2026-01-24 20:41:22
448	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:42:13	2026-01-24 20:42:13
449	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:42:17	2026-01-24 20:42:17
450	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:42:24	2026-01-24 20:42:24
451	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:42:37	2026-01-24 20:42:37
452	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:44:43	2026-01-24 20:44:43
453	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:44:49	2026-01-24 20:44:49
454	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:47:36	2026-01-24 20:47:36
455	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:47:41	2026-01-24 20:47:41
456	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:47:45	2026-01-24 20:47:45
457	mervin07	director(a)	Permisos	Usuarios	Permisos actualizados para rol: secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:47:59	2026-01-24 20:47:59
458	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:48:07	2026-01-24 20:48:07
459	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:48:11	2026-01-24 20:48:11
460	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:48:21	2026-01-24 20:48:21
461	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:48:50	2026-01-24 20:48:50
462	mervin07	director(a)	Permisos	Usuarios	Permisos actualizados para rol: secretaria	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:49:04	2026-01-24 20:49:04
463	mervin07	director(a)	Permisos	Usuarios	Permisos actualizados para rol: directivo	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:49:15	2026-01-24 20:49:15
464	mervin07	director(a)	Editar Usuario	Usuarios	Usuario: deivig32. Rol pasó de directivo a directivo	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:49:27	2026-01-24 20:49:27
465	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:49:32	2026-01-24 20:49:32
466	deivig32	directivo	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:49:35	2026-01-24 20:49:35
467	deivig32	directivo	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:49:39	2026-01-24 20:49:39
468	diego02	secretaria	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:49:49	2026-01-24 20:49:49
469	diego02	secretaria	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:49:54	2026-01-24 20:49:54
470	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:50:05	2026-01-24 20:50:05
471	mervin07	director(a)	Permisos	Usuarios	Permisos actualizados para rol: directivo	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:50:15	2026-01-24 20:50:15
472	mervin07	director(a)	Cierre de Sesión	Seguridad	El usuario cerró sesión manualmente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 20:50:25	2026-01-24 20:50:25
473	mervin07	director(a)	Login Exitoso	Seguridad	El usuario inició sesión correctamente.	192.168.1.200	Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36	2026-01-24 21:01:51	2026-01-24 21:01:51
\.


--
-- Data for Name: cache; Type: TABLE DATA; Schema: public; Owner: liceo_app
--

COPY public.cache (key, value, expiration) FROM stdin;
\.


--
-- Data for Name: cache_locks; Type: TABLE DATA; Schema: public; Owner: liceo_app
--

COPY public.cache_locks (key, owner, expiration) FROM stdin;
\.


--
-- Data for Name: docentes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.docentes (id_docente, nombres, apellidos, cedula, materias, foto, activo) FROM stdin;
1	Mervin Jesús	Fernández Morales	21230399	Telemática, Orientación	doc_6930dc01edcfd.jpg	t
5	Rafael Arturo	Ortíz González	30206399	Telemática, Orientación	doc_69321b141f7a7.jpg	t
4	María Antonia	Layet	21230389	Educación Física, Biología	doc_69321a5c79156.jpg	t
8	Mervis Jesús	Fernández	13003960	Electricidad	docente_1765493219.jpg	t
2	Mauricio	León	28767586	Matemática, Física	doc_693217e40e5b9.jpg	t
\.


--
-- Data for Name: failed_jobs; Type: TABLE DATA; Schema: public; Owner: liceo_app
--

COPY public.failed_jobs (id, uuid, connection, queue, payload, exception, failed_at) FROM stdin;
\.


--
-- Data for Name: horarios; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.horarios (id_horario, dia_semana, hora_inicio, hora_fin, materia, grado, profesor, aula, periodo_academico, creado_en) FROM stdin;
2	LUNES	07:40:00	08:20:00	MATEMÁTICAS	4to B	Prof. Carlos Rodríguez	Aula 8	2025-2026	2025-12-03 16:07:11.174664
3	LUNES	08:20:00	09:00:00	CIENCIAS NATURALES	3ro C	Prof. Ana Martínez	Aula 5	2025-2026	2025-12-03 16:07:11.174664
7	LUNES	12:40:00	13:20:00	INGLÉS	3ro C	Prof. Jorge Díaz	Aula 5	2025-2026	2025-12-03 16:07:11.174664
8	LUNES	13:20:00	14:00:00	EDUCACIÓN FÍSICA	4to B	Prof. Pedro Sánchez	Cancha	2025-2026	2025-12-03 16:07:11.174664
10	MARTES	08:20:00	09:00:00	FÍSICA	4to A	Prof. Roberto Méndez	Aula 11	2025-2026	2025-12-03 16:07:11.174664
17	JUEVES	08:20:00	09:00:00	MATEMÁTICAS	3ro C	Prof. Carlos Rodríguez	Aula 5	2025-2026	2025-12-03 16:07:11.174664
19	JUEVES	13:20:00	14:00:00	TECNOLOGÍA	4to B	Prof. Andrés Vargas	Taller Electricidad 1	2025-2026	2025-12-03 16:07:11.174664
21	VIERNES	09:00:00	09:40:00	FILOSOFÍA	4to A	Prof. Ricardo Morales	Aula 11	2025-2026	2025-12-03 16:07:11.174664
23	VIERNES	12:40:00	13:20:00	TUTORÍA	5to B	Prof. Elena Ramírez	Aula 8	2025-2026	2025-12-03 16:07:11.174664
14	MIÉRCOLES	09:00:00	09:40:00	BIOLOGÍA	5to B	Prof. Ana Martínez	Laboratorio	2025-2026	2025-12-03 16:07:11.174664
28	LUNES	07:00:00	08:20:00	Telemática	2do C	Rafael Arturo Ortíz González	Telemática 01	2025-2026	2025-12-04 19:37:16.999859
4	LUNES	08:40:00	10:00:00	Orientación	5to A	Rafael Arturo Ortíz González	Aula 8	2025-2026	2025-12-03 16:07:11.174664
24	LUNES	07:00:00	10:00:00	Orientación	4to A	Fernández Morales Mervin Jesús	Aula 9	2025-2026	2025-12-04 16:27:11.232922
26	LUNES	13:00:00	14:20:00	Matemática	1ro A	León Mauricio	Aula 2	2025-2026	2025-12-04 19:23:42.780826
33	VIERNES	07:00:00	08:20:00	Telemática	2do C	Ortíz González Rafael Arturo	Telemática 1	2025-2026	2025-12-11 18:43:17.711358
34	VIERNES	08:40:00	11:20:00	Telemática	2do C	Ortíz González Rafael Arturo	Aula 7	2025-2026	2025-12-11 18:43:43.811608
25	LUNES	10:00:00	12:40:00	Telemática	1ro B	Fernández Morales Mervin Jesús	Aula 9	2025-2026	2025-12-04 19:22:38.002001
27	LUNES	07:00:00	08:20:00	Educación Física	1ro B	Layet María Antonia	Aula 1	2025-2026	2025-12-04 19:34:17.252087
29	LUNES	07:00:00	08:20:00	Telemática	1ro C	Ortíz González Rafael Arturo	Aula 16	2025-2026	2025-12-04 19:48:55.591532
35	LUNES	10:00:00	12:40:00	Electricidad	1ro A	Fernández Mervis Jesús	Aula 10	2025-2026	2026-01-22 22:58:43.076844
31	MARTES	07:00:00	10:00:00	Física	1ro B	León Mauricio	Aula 4	2025-2026	2025-12-10 11:42:59.566493
36	LUNES	13:00:00	15:40:00	Telemática	1ro B	Fernández Morales Mervin Jesús	Aula 7	2025-2026	2026-01-23 10:15:32.644035
\.


--
-- Data for Name: job_batches; Type: TABLE DATA; Schema: public; Owner: liceo_app
--

COPY public.job_batches (id, name, total_jobs, pending_jobs, failed_jobs, failed_job_ids, options, cancelled_at, created_at, finished_at) FROM stdin;
\.


--
-- Data for Name: jobs; Type: TABLE DATA; Schema: public; Owner: liceo_app
--

COPY public.jobs (id, queue, payload, attempts, reserved_at, available_at, created_at) FROM stdin;
\.


--
-- Data for Name: migrations; Type: TABLE DATA; Schema: public; Owner: liceo_app
--

COPY public.migrations (id, migration, batch) FROM stdin;
1	0001_01_01_000000_create_users_table	1
2	0001_01_01_000001_create_cache_table	1
3	0001_01_01_000002_create_jobs_table	1
4	2025_12_06_175100_create_personal_access_tokens_table	1
5	2025_12_10_223354_create_bitacora_table	2
6	2025_12_10_234254_create_permission_tables	3
7	2025_12_11_152457_eliminar_tablas_spatie	4
8	2025_12_22_224307_agregar_bloqueo_a_users	5
\.


--
-- Data for Name: password_reset_tokens; Type: TABLE DATA; Schema: public; Owner: liceo_app
--

COPY public.password_reset_tokens (email, token, created_at) FROM stdin;
\.


--
-- Data for Name: permisos; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.permisos (id_permiso, nombre_permiso, descripcion) FROM stdin;
1	consultar	Permiso para consultar registros
2	crear	Permiso para crear nuevos registros
3	editar	Permiso para editar registros
4	eliminar	Permiso para eliminar registros
5	generar_reportes	Permiso para generar reportes
6	gestion_usuarios	Permiso para gestionar usuarios
7	consultar_promedios	Consultar promedios académicos
8	gestion_horarios	Gestión de Horarios Académicos y Docentes
9	reportar	Permiso general de reportes
\.


--
-- Data for Name: personal_access_tokens; Type: TABLE DATA; Schema: public; Owner: liceo_app
--

COPY public.personal_access_tokens (id, tokenable_type, tokenable_id, name, token, abilities, last_used_at, expires_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: representantes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.representantes (id_representante, nombre, apellido, cedula_representante, email_representante, telefono_representante, genero_representante, fecha_de_nacimiento_representante, direccion_representante, nacionalidad_representante, foto_representante) FROM stdin;
17	María	Layet	17647585	maria@gmail.com	04228495847	Femenino	1978-06-15	Plaza de Toros	Venezolana	692f3c75bc4ce.jpg
15	Rafael Arturo	González	19825374	rafael@gmail.com	04142736475	Masculino	1981-06-25	La Curva de Molina	Venezolano	692f3bc42c187.jpg
6	Mervin Jesús	Fernandez Morales	30843814	mervinfernandez07@gmail.com	04128974576	Masculino	2004-12-07	La Concepción	Venezolano	692df975208a1.jpg
22	Mauricio Andrés	León Briceño	14563456	mauricio@gmail.com	04142839485	Masculino	1977-06-09	Plaza de Toros	Venezolano	693b487cf0e0e.jpg
\.


--
-- Data for Name: rol_permiso; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.rol_permiso (id_rol, id_permiso) FROM stdin;
3	1
3	2
3	3
3	4
3	5
3	6
3	7
1	7
3	8
2	5
2	7
3	9
2	1
2	2
2	3
2	4
2	9
1	5
1	1
1	2
1	3
1	4
1	9
2	8
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.roles (id_rol, nombre_rol, descripcion) FROM stdin;
1	secretaria	Acceso a registros y gestión administrativa
2	directivo	Equipo directivo (coordinadores, subdirectores)
3	director(a)	Acceso total al sistema
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: liceo_app
--

COPY public.sessions (id, user_id, ip_address, user_agent, payload, last_activity) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: liceo_app
--

COPY public.users (id, name, email, email_verified_at, password, remember_token, created_at, updated_at, intentos_fallidos, bloqueado_hasta, bloqueo_permanente) FROM stdin;
\.


--
-- Data for Name: usuario; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.usuario (id, nombre_usuario, "contraseña", id_rol) FROM stdin;
1	mervin07	$2y$12$HqJUFVjHZXBzmucG59udf.QEoP.5LdxjDfKfgpXc97eYXDfNEZpY6	3
15	diego02	$2y$12$61YMmnJDnKnztn/5daVZlOQUEY85tJY1Juyb1hjuAynpFBCHD.Aum	1
23	deivig	$2y$12$B47W5.6TqQEII2qnKxDVIuW4lCCdILquynJJKYkhxF8q4cICnQY1K	1
22	deivig32	$2y$12$0NL31sqFyx96mmQ7eR4lt.Yttilmk/U.SL4U.RRRpulDbxN/xVX/i	2
\.


--
-- Name: alumnos_id_alumno_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.alumnos_id_alumno_seq', 0, false);


--
-- Name: bitacora_id_seq; Type: SEQUENCE SET; Schema: public; Owner: liceo_app
--

SELECT pg_catalog.setval('public.bitacora_id_seq', 473, true);


--
-- Name: docentes_id_docente_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.docentes_id_docente_seq', 8, true);


--
-- Name: failed_jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: liceo_app
--

SELECT pg_catalog.setval('public.failed_jobs_id_seq', 1, false);


--
-- Name: horarios_id_horario_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.horarios_id_horario_seq', 36, true);


--
-- Name: jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: liceo_app
--

SELECT pg_catalog.setval('public.jobs_id_seq', 1, false);


--
-- Name: migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: liceo_app
--

SELECT pg_catalog.setval('public.migrations_id_seq', 8, true);


--
-- Name: permisos_id_permiso_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.permisos_id_permiso_seq', 0, false);


--
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: liceo_app
--

SELECT pg_catalog.setval('public.personal_access_tokens_id_seq', 1, false);


--
-- Name: representantes_id_representante_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.representantes_id_representante_seq', 0, false);


--
-- Name: roles_id_rol_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.roles_id_rol_seq', 0, false);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: liceo_app
--

SELECT pg_catalog.setval('public.users_id_seq', 1, false);


--
-- Name: usuario_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.usuario_id_seq', 0, false);


--
-- Name: alumnos alumnos_cedula_alumno_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alumnos
    ADD CONSTRAINT alumnos_cedula_alumno_key UNIQUE (cedula_alumno);


--
-- Name: alumnos alumnos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alumnos
    ADD CONSTRAINT alumnos_pkey PRIMARY KEY (id_alumno);


--
-- Name: bitacora bitacora_pkey; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.bitacora
    ADD CONSTRAINT bitacora_pkey PRIMARY KEY (id);


--
-- Name: cache_locks cache_locks_pkey; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.cache_locks
    ADD CONSTRAINT cache_locks_pkey PRIMARY KEY (key);


--
-- Name: cache cache_pkey; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.cache
    ADD CONSTRAINT cache_pkey PRIMARY KEY (key);


--
-- Name: docentes docentes_cedula_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.docentes
    ADD CONSTRAINT docentes_cedula_key UNIQUE (cedula);


--
-- Name: docentes docentes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.docentes
    ADD CONSTRAINT docentes_pkey PRIMARY KEY (id_docente);


--
-- Name: failed_jobs failed_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.failed_jobs
    ADD CONSTRAINT failed_jobs_pkey PRIMARY KEY (id);


--
-- Name: failed_jobs failed_jobs_uuid_unique; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.failed_jobs
    ADD CONSTRAINT failed_jobs_uuid_unique UNIQUE (uuid);


--
-- Name: horarios horarios_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.horarios
    ADD CONSTRAINT horarios_pkey PRIMARY KEY (id_horario);


--
-- Name: job_batches job_batches_pkey; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.job_batches
    ADD CONSTRAINT job_batches_pkey PRIMARY KEY (id);


--
-- Name: jobs jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_pkey PRIMARY KEY (id);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (id);


--
-- Name: password_reset_tokens password_reset_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_pkey PRIMARY KEY (email);


--
-- Name: permisos permisos_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.permisos
    ADD CONSTRAINT permisos_pkey PRIMARY KEY (id_permiso);


--
-- Name: personal_access_tokens personal_access_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.personal_access_tokens
    ADD CONSTRAINT personal_access_tokens_pkey PRIMARY KEY (id);


--
-- Name: personal_access_tokens personal_access_tokens_token_unique; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.personal_access_tokens
    ADD CONSTRAINT personal_access_tokens_token_unique UNIQUE (token);


--
-- Name: representantes representantes_cedula_representante_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.representantes
    ADD CONSTRAINT representantes_cedula_representante_key UNIQUE (cedula_representante);


--
-- Name: representantes representantes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.representantes
    ADD CONSTRAINT representantes_pkey PRIMARY KEY (id_representante);


--
-- Name: rol_permiso rol_permiso_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.rol_permiso
    ADD CONSTRAINT rol_permiso_pkey PRIMARY KEY (id_rol, id_permiso);


--
-- Name: roles roles_nombre_rol_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_nombre_rol_key UNIQUE (nombre_rol);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id_rol);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: liceo_app
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: usuario usuario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_pkey PRIMARY KEY (id);


--
-- Name: idx_horarios_aula; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_horarios_aula ON public.horarios USING btree (aula);


--
-- Name: idx_horarios_dia_hora; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_horarios_dia_hora ON public.horarios USING btree (dia_semana, hora_inicio);


--
-- Name: idx_horarios_grado; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_horarios_grado ON public.horarios USING btree (grado);


--
-- Name: idx_horarios_profesor; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_horarios_profesor ON public.horarios USING btree (profesor);


--
-- Name: jobs_queue_index; Type: INDEX; Schema: public; Owner: liceo_app
--

CREATE INDEX jobs_queue_index ON public.jobs USING btree (queue);


--
-- Name: personal_access_tokens_expires_at_index; Type: INDEX; Schema: public; Owner: liceo_app
--

CREATE INDEX personal_access_tokens_expires_at_index ON public.personal_access_tokens USING btree (expires_at);


--
-- Name: personal_access_tokens_tokenable_type_tokenable_id_index; Type: INDEX; Schema: public; Owner: liceo_app
--

CREATE INDEX personal_access_tokens_tokenable_type_tokenable_id_index ON public.personal_access_tokens USING btree (tokenable_type, tokenable_id);


--
-- Name: sessions_last_activity_index; Type: INDEX; Schema: public; Owner: liceo_app
--

CREATE INDEX sessions_last_activity_index ON public.sessions USING btree (last_activity);


--
-- Name: sessions_user_id_index; Type: INDEX; Schema: public; Owner: liceo_app
--

CREATE INDEX sessions_user_id_index ON public.sessions USING btree (user_id);


--
-- Name: alumnos bloqueo_delete_alumnos; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER bloqueo_delete_alumnos BEFORE DELETE ON public.alumnos FOR EACH ROW EXECUTE FUNCTION public.bloquear_operacion_directa_inteligente();


--
-- Name: representantes bloqueo_delete_representantes; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER bloqueo_delete_representantes BEFORE DELETE ON public.representantes FOR EACH ROW EXECUTE FUNCTION public.bloquear_operacion_directa_inteligente();


--
-- Name: usuario bloqueo_delete_usuario; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER bloqueo_delete_usuario BEFORE DELETE ON public.usuario FOR EACH ROW EXECUTE FUNCTION public.bloquear_operacion_directa_inteligente();


--
-- Name: alumnos bloqueo_insert_alumnos; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER bloqueo_insert_alumnos BEFORE INSERT ON public.alumnos FOR EACH ROW EXECUTE FUNCTION public.bloquear_operacion_directa_inteligente();


--
-- Name: representantes bloqueo_insert_representantes; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER bloqueo_insert_representantes BEFORE INSERT ON public.representantes FOR EACH ROW EXECUTE FUNCTION public.bloquear_operacion_directa_inteligente();


--
-- Name: usuario bloqueo_insert_usuario; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER bloqueo_insert_usuario BEFORE INSERT ON public.usuario FOR EACH ROW EXECUTE FUNCTION public.bloquear_operacion_directa_inteligente();


--
-- Name: alumnos bloqueo_update_alumnos; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER bloqueo_update_alumnos BEFORE UPDATE ON public.alumnos FOR EACH ROW EXECUTE FUNCTION public.bloquear_operacion_directa_inteligente();


--
-- Name: representantes bloqueo_update_representantes; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER bloqueo_update_representantes BEFORE UPDATE ON public.representantes FOR EACH ROW EXECUTE FUNCTION public.bloquear_operacion_directa_inteligente();


--
-- Name: usuario bloqueo_update_usuario; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER bloqueo_update_usuario BEFORE UPDATE ON public.usuario FOR EACH ROW EXECUTE FUNCTION public.bloquear_operacion_directa_inteligente();


--
-- Name: alumnos alumnos_id_representante_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alumnos
    ADD CONSTRAINT alumnos_id_representante_fkey FOREIGN KEY (id_representante) REFERENCES public.representantes(id_representante);


--
-- Name: rol_permiso rol_permiso_id_permiso_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.rol_permiso
    ADD CONSTRAINT rol_permiso_id_permiso_fkey FOREIGN KEY (id_permiso) REFERENCES public.permisos(id_permiso);


--
-- Name: rol_permiso rol_permiso_id_rol_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.rol_permiso
    ADD CONSTRAINT rol_permiso_id_rol_fkey FOREIGN KEY (id_rol) REFERENCES public.roles(id_rol);


--
-- Name: usuario usuario_id_rol_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.usuario
    ADD CONSTRAINT usuario_id_rol_fkey FOREIGN KEY (id_rol) REFERENCES public.roles(id_rol);


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

GRANT ALL ON SCHEMA public TO liceo_app;


--
-- Name: TABLE alumnos; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.alumnos TO liceo_app;


--
-- Name: SEQUENCE alumnos_id_alumno_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT USAGE ON SEQUENCE public.alumnos_id_alumno_seq TO liceo_app;


--
-- Name: TABLE docentes; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.docentes TO liceo_app;


--
-- Name: SEQUENCE docentes_id_docente_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,USAGE ON SEQUENCE public.docentes_id_docente_seq TO liceo_app;


--
-- Name: TABLE horarios; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.horarios TO liceo_app;


--
-- Name: SEQUENCE horarios_id_horario_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,USAGE ON SEQUENCE public.horarios_id_horario_seq TO liceo_app;


--
-- Name: TABLE permisos; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.permisos TO liceo_app;


--
-- Name: SEQUENCE permisos_id_permiso_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT USAGE ON SEQUENCE public.permisos_id_permiso_seq TO liceo_app;


--
-- Name: TABLE representantes; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.representantes TO liceo_app;


--
-- Name: SEQUENCE representantes_id_representante_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT USAGE ON SEQUENCE public.representantes_id_representante_seq TO liceo_app;


--
-- Name: TABLE rol_permiso; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.rol_permiso TO liceo_app;


--
-- Name: TABLE roles; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.roles TO liceo_app;


--
-- Name: SEQUENCE roles_id_rol_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT USAGE ON SEQUENCE public.roles_id_rol_seq TO liceo_app;


--
-- Name: TABLE usuario; Type: ACL; Schema: public; Owner: postgres
--

GRANT SELECT,INSERT,DELETE,UPDATE ON TABLE public.usuario TO liceo_app;


--
-- Name: SEQUENCE usuario_id_seq; Type: ACL; Schema: public; Owner: postgres
--

GRANT USAGE ON SEQUENCE public.usuario_id_seq TO liceo_app;


--
-- PostgreSQL database dump complete
--

\unrestrict xrAPhrlbLQ0N6MWcsuYEw3aUCManPh27vKQdSESeaxgWyVOcZPUiRpFIlIymtED

