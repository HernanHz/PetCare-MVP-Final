import { useState, type FormEvent, type ReactNode } from "react"
import {
  appointmentMonth,
  formatAppointmentDate,
  formatAppointmentTime,
  loadAppointments,
  persistAppointments,
  splitAppointments,
  type Appointment,
  type AppointmentStatus,
  type PetAudience,
} from "./appointments"

type Screen = "login" | "register" | "home" | "results" | "provider" | "request" | "confirmation" | "appointments" | "system"

type Audience = PetAudience

type ServiceOption = {
  name: string
  description: string
  price: number
}

const servicesByAudience: Record<Audience, ServiceOption[]> = {
  dogs: [
    {
      name: "Baño completo",
      description: "Incluye secado y cepillado",
      price: 25,
    },
    {
      name: "Baño + corte",
      description: "Corte según raza y tamaño",
      price: 38,
    },
    { name: "Cuidado de uñas", description: "Corte y limado suave", price: 12 },
  ],
  cats: [
    {
      name: "Baño para gatos",
      description: "Limpieza suave y secado tibio",
      price: 25,
    },
    {
      name: "Peluquería felina",
      description: "Cepillado y cuidado del pelaje",
      price: 38,
    },
    { name: "Cuidado de uñas", description: "Corte y limado suave", price: 12 },
  ],
}

type IconName = "paw" | "search" | "calendar" | "home" | "bath" | "cut" | "medical" | "walk" | "star" | "pin" | "arrow" | "clock" | "user" | "check" | "plus" | "briefcase" | "inbox" | "eye"

const photos = {
  owner: "/images/petcare-login.webp",
  featured: "/images/petcare-spa-owner.webp",
  catFamily: "/images/petcare-cat-family.webp",
  catPlay:
    "https://images.unsplash.com/photo-1772103703388-69ae776c562f?auto=format&fit=crop&w=1000&q=85",
  catCare:
    "https://images.unsplash.com/photo-1547565527-389ccd19e85b?auto=format&fit=crop&w=1000&q=85",
  catVet:
    "https://images.unsplash.com/photo-1725409796872-8b41e8eca929?auto=format&fit=crop&w=1000&q=85",
  catLove:
    "https://images.unsplash.com/photo-1415369629372-26f2fe60c467?auto=format&fit=crop&w=1000&q=85",
  spa: "https://images.unsplash.com/photo-1777977616877-732a5f26a60a?auto=format&fit=crop&w=1200&q=85",
  walk: "https://images.unsplash.com/photo-1668758792568-20368cac9465?auto=format&fit=crop&w=1200&q=85",
  care: "https://images.unsplash.com/photo-1718791985124-cadccbc4be41?auto=format&fit=crop&w=1200&q=85",
  cat: "https://images.unsplash.com/photo-1585435618194-4dffd09bd384?auto=format&fit=crop&w=1200&q=85",
  dog: "https://images.unsplash.com/photo-1602900017944-678041f27dbc?auto=format&fit=crop&w=1200&q=85",
}

const screenNames: { id: Screen label: string group: string }[] = [
  { id: "system", label: "Sistema de diseño", group: "Identidad" },
  { id: "login", label: "01 · Inicio de sesión", group: "Propietario" },
  { id: "register", label: "02 · Registro", group: "Propietario" },
  { id: "home", label: "03 · Inicio y búsqueda", group: "Propietario" },
  { id: "results", label: "04 · Resultados", group: "Propietario" },
  { id: "provider", label: "05 · Proveedor", group: "Propietario" },
  { id: "request", label: "06 · Solicitud", group: "Propietario" },
  { id: "confirmation", label: "07 · Confirmación", group: "Propietario" },
  { id: "appointments", label: "08 · Mis citas", group: "Propietario" },
]

function Icon({ name, size = 20 }: { name: IconName size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  }
  const paths: Record<IconName, ReactNode> = {
    paw: (
      <>
        <ellipse cx="12" cy="15.4" rx="5.2" ry="4.1" />
        <ellipse cx="5.7" cy="10.4" rx="2" ry="2.5" />
        <ellipse cx="18.3" cy="10.4" rx="2" ry="2.5" />
        <ellipse cx="9" cy="6.4" rx="2" ry="2.5" />
        <ellipse cx="15" cy="6.4" rx="2" ry="2.5" />
      </>
    ),
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.2 4.2" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M7 3v4M17 3v4M3 10h18" />
      </>
    ),
    home: (
      <>
        <path d="m3 11 9-7 9 7" />
        <path d="M5.5 10v10h13V10M9.5 20v-6h5v6" />
      </>
    ),
    bath: (
      <>
        <path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-3Z" />
        <path d="M7 12V7a3 3 0 0 1 6 0M7 20v2M17 20v2" />
        <circle cx="17" cy="7" r="1" />
      </>
    ),
    cut: (
      <>
        <circle cx="6" cy="7" r="3" />
        <circle cx="6" cy="17" r="3" />
        <path d="m8.5 8.5 11 7M8.5 15.5l11-7" />
      </>
    ),
    medical: (
      <>
        <path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5V4Z" />
      </>
    ),
    walk: (
      <>
        <circle cx="12" cy="4.5" r="2" />
        <path d="m9 21 1-7-3-2 2-5 4 3 4 1M13 10l-1 5 4 6" />
      </>
    ),
    star: (
      <path d="m12 3 2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8L12 3Z" />
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    arrow: (
      <>
        <path d="M19 12H5M11 18l-6-6 6-6" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="13" rx="3" />
        <path d="M9 7V4h6v3M3 12h18" />
      </>
    ),
    inbox: (
      <>
        <path d="M4 5h16l2 12H15l-2 3h-2l-2-3H2L4 5Z" />
        <path d="M8 10h8" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
  }
  return <svg {...common}>{paths[name]}</svg>
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className={`logo ${light ? "logo--light" : ""}`}>
      <span className="logo__mark">
        <Icon name="paw" size={23} />
      </span>
      <span>PetCare</span>
    </div>
  )
}

function Button({
  children,
  onClick,
  kind = "primary",
  full = false,
  icon,
  type = "button",
}: {
  children: ReactNode
  onClick?: () => void
  kind?: "primary" | "secondary" | "ghost" | "terracotta"
  full?: boolean
  icon?: IconName
  type?: "button" | "submit"
}) {
  return (
    <button
      type={type}
      className={`button button--${kind} ${full ? "button--full" : ""}`}
      onClick={onClick}
    >
      {icon && <Icon name={icon} size={18} />}
      {children}
    </button>
  )
}

function Field({
  label,
  placeholder,
  type = "text",
  textarea = false,
  required = false,
}: {
  label: string
  placeholder: string
  type?: string
  textarea?: boolean
  required?: boolean
}) {
  return (
    <label className="field">
      <span>
        {label}
        {required && <b aria-hidden="true"> *</b>}
      </span>
      {textarea ? (
        <textarea placeholder={placeholder} rows={3} required={required} />
      ) : (
        <input type={type} placeholder={placeholder} required={required} />
      )}
    </label>
  )
}

function Rating({
  score = "4.9",
  reviews,
}: {
  score?: string
  reviews?: string
}) {
  return (
    <span className="rating">
      <Icon name="star" size={15} /> <strong>{score}</strong>
      {reviews && <span>({reviews})</span>}
    </span>
  )
}

function PetTag({ type }: { type: "Perros" | "Gatos" }) {
  return (
    <span className={`pet-tag ${type === "Gatos" ? "pet-tag--cat" : ""}`}>
      <Icon name="paw" size={13} />
      {type}
    </span>
  )
}

function TopBar({
  title,
  back,
  action,
}: {
  title?: string
  back?: () => void
  action?: ReactNode
}) {
  return (
    <header className="topbar">
      {back ? (
        <button className="icon-button" onClick={back} aria-label="Volver">
          <Icon name="arrow" />
        </button>
      ) : (
        <Logo />
      )}
      {title && <h1>{title}</h1>}
      <div className="topbar__action">{action}</div>
    </header>
  )
}

function BottomNav({
  screen,
  go,
}: {
  screen: Screen
  go: (screen: Screen) => void
}) {
  return (
    <nav className="bottom-nav" aria-label="Navegación principal">
      <button
        className={screen === "home" ? "active" : ""}
        onClick={() => go("home")}
      >
        <Icon name="home" />
        <span>Inicio</span>
      </button>
      <button
        className={screen === "results" ? "active" : ""}
        onClick={() => go("results")}
      >
        <Icon name="search" />
        <span>Buscar</span>
      </button>
      <button
        className={screen === "appointments" ? "active" : ""}
        onClick={() => go("appointments")}
      >
        <Icon name="calendar" />
        <span>Citas</span>
      </button>
    </nav>
  )
}

function ProviderCard({
  image,
  name,
  service,
  score,
  reviews,
  petTypes = ["Perros", "Gatos"],
  onClick,
}: {
  image: string
  name: string
  service: string
  score: string
  reviews?: string
  petTypes?: ("Perros" | "Gatos")[]
  onClick: () => void
}) {
  return (
    <article className="provider-card">
      <img
        className={
          image === photos.featured ? "photo-featured-card" : undefined
        }
        src={image}
        alt=""
      />
      <div className="provider-card__body">
        <div className="provider-card__heading">
          <div>
            <h3>{name}</h3>
            <p>{service}</p>
          </div>
          <Rating score={score} reviews={reviews} />
        </div>
        <div className="tag-row">
          {petTypes.map((type) => (
            <PetTag key={type} type={type} />
          ))}
        </div>
        <Button kind="secondary" full onClick={onClick}>
          Ver detalles
        </Button>
      </div>
    </article>
  )
}

function CatServiceCard({
  image,
  title,
  description,
  featured = false,
  onClick,
}: {
  image: string
  title: string
  description: string
  featured?: boolean
  onClick: () => void
}) {
  return (
    <article
      className={`cat-service-card ${
        featured ? "cat-service-card--featured" : ""
      }`}
    >
      <div className="cat-service-card__image">
        <img
          src={image}
          alt={
            featured
              ? "Familia compartiendo un momento en casa con su gato"
              : `Servicio de ${title.toLowerCase()}`
          }
        />
        {featured && <span>Para sus momentos de calma</span>}
      </div>
      <div className="cat-service-card__body">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <div className="cat-service-card__meta">
          <span>María González</span>
          <Rating score="4.9" />
        </div>
        <Button kind="secondary" full onClick={onClick}>
          Ver detalles
        </Button>
      </div>
    </article>
  )
}

function AuthScreen({
  mode,
  go,
}: {
  mode: "login" | "register"
  go: (screen: Screen) => void
}) {
  const login = mode === "login"
  const [resetRequested, setResetRequested] = useState(false)
  return (
    <main className="auth-screen">
      <div
        className={`auth-photo ${
          login ? "auth-photo--uploaded" : "auth-photo--featured"
        }`}
      >
        <img
          src={login ? photos.owner : photos.featured}
          alt={
            login
              ? "Mujer abrazando con cariño a su perro en un parque"
              : "Mujer acompañada de su perro en casa"
          }
        />
        <div className="auth-photo__copy">
          <Logo light />
          <p>
            El cuidado de tu mascota,
            <br />
            en buenas manos.
          </p>
        </div>
      </div>
      <section className="auth-content">
        <div className="eyebrow">
          {login ? "Qué bueno verte" : "Bienvenido a la comunidad"}
        </div>
        <h1>{login ? "Cuidarlos empieza aquí." : "Crea tu cuenta PetCare."}</h1>
        <p className="lead">
          {login
            ? "Encuentra personas confiables para cuidar a quien más quieres."
            : "Crea tu perfil para encontrar servicios confiables cerca de ti."}
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            go("home")
          }}
        >
          {!login && (
            <Field
              label="Nombre completo"
              placeholder="Ej. Mayra González"
              required
            />
          )}
          <Field
            label="Correo electrónico"
            placeholder="nombre@correo.com"
            type="email"
            required
          />
          <Field
            label="Contraseña"
            placeholder="Mínimo 8 caracteres"
            type="password"
            required
          />
          {login && (
            <button
              type="button"
              className="forgot-link"
              onClick={() => setResetRequested(true)}
            >
              ¿Olvidaste tu contraseña?
            </button>
          )}
          {login && resetRequested && (
            <p className="inline-message">
              <Icon name="check" size={15} /> Te enviaremos instrucciones al
              correo ingresado.
            </p>
          )}
          {!login && (
            <p className="form-consent">
              Al crear tu cuenta aceptas las condiciones de uso y el tratamiento
              responsable de tus datos.
            </p>
          )}
          <Button type="submit" full>
            {login ? "Iniciar sesión" : "Crear cuenta"}
          </Button>
        </form>
        <p className="auth-switch">
          {login ? "¿Aún no tienes cuenta?" : "¿Ya tienes una cuenta?"}{" "}
          <button onClick={() => go(login ? "register" : "login")}>
            {login ? "Regístrate" : "Inicia sesión"}
          </button>
        </p>
      </section>
    </main>
  )
}

function HomeScreen({
  go,
  openProvider,
}: {
  go: (screen: Screen) => void
  openProvider: (audience: Audience) => void
}) {
  const [petFilter, setPetFilter] = useState<"all" | Audience>("all")
  const categories: { icon: IconName label: string }[] = [
    { icon: "bath", label: "Baño" },
    { icon: "cut", label: "Corte" },
    { icon: "medical", label: "Veterinaria" },
    { icon: "walk", label: "Paseo" },
  ]
  return (
    <main className="app-screen">
      <TopBar
        action={
          <button
            className="avatar"
            onClick={() => go("appointments")}
            aria-label="Ver mis citas"
          >
            MG
          </button>
        }
      />
      <section className="page-content home-content">
        <div className="welcome">
          <div>
            <span className="eyebrow">Hola, Mayra</span>
            <h1>¿Qué necesita Luna hoy?</h1>
          </div>
          <span className="paw-print">
            <Icon name="paw" />
          </span>
        </div>
        <form
          className="search-box"
          onSubmit={(e) => {
            e.preventDefault()
            go("results")
          }}
        >
          <Icon name="search" />
          <input aria-label="Buscar servicios" placeholder="¿Qué buscar?" />
          <Button type="submit">Buscar</Button>
        </form>
        <div className="section-heading">
          <h2>Explora por categoría</h2>
          <button onClick={() => go("results")}>Ver todas</button>
        </div>
        <div className="categories">
          {categories.map((item) => (
            <button key={item.label} onClick={() => go("results")}>
              <span>
                <Icon name={item.icon} />
              </span>
              {item.label}
            </button>
          ))}
        </div>
        <div className="pet-filter-heading">
          <div>
            <span className="eyebrow">Servicios para cada compañero</span>
            <h2>¿A quién cuidamos hoy?</h2>
          </div>
        </div>
        <div
          className="pet-filter"
          role="group"
          aria-label="Filtrar por tipo de mascota"
        >
          <button
            className={petFilter === "all" ? "active" : ""}
            onClick={() => setPetFilter("all")}
          >
            Todos
          </button>
          <button
            className={petFilter === "dogs" ? "active" : ""}
            onClick={() => setPetFilter("dogs")}
          >
            <Icon name="paw" size={14} /> Perros
          </button>
          <button
            className={petFilter === "cats" ? "active" : ""}
            onClick={() => setPetFilter("cats")}
          >
            <Icon name="paw" size={14} /> Gatos
          </button>
        </div>
        {petFilter !== "cats" && (
          <>
            <div className="section-heading">
              <div>
                <span className="eyebrow">Cerca de ti</span>
                <h2>
                  {petFilter === "dogs"
                    ? "Servicios para perros"
                    : "Recomendados con cariño"}
                </h2>
              </div>
              <button onClick={() => go("results")}>Ver más</button>
            </div>
            <div className="card-scroll">
              <ProviderCard
                image={photos.featured}
                name="María González"
                service="Spa Canino Guau · Baño y peluquería"
                score="4.9"
                reviews="127 reseñas"
                petTypes={["Perros"]}
                onClick={() => openProvider("dogs")}
              />
              <ProviderCard
                image={photos.walk}
                name="Patas al Parque"
                service="Paseos y cuidado por horas"
                score="4.8"
                petTypes={["Perros"]}
                onClick={() => openProvider("dogs")}
              />
            </div>
          </>
        )}
        {petFilter === "cats" && (
          <section className="cat-section" aria-label="Servicios para gatos">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Selección felina</span>
                <h2>Cuidados a su propio ritmo</h2>
              </div>
              <span className="section-count">4 servicios</span>
            </div>
            <div className="cat-service-grid">
              <CatServiceCard
                featured
                image={photos.catFamily}
                title="Cuidado de gatos"
                description="Atención tranquila y personalizada en un entorno de confianza."
                onClick={() => openProvider("cats")}
              />
              <CatServiceCard
                image={photos.catCare}
                title="Baño para gatos"
                description="Limpieza suave, secado tibio y mucho respeto por sus tiempos."
                onClick={() => openProvider("cats")}
              />
              <CatServiceCard
                image={photos.catVet}
                title="Veterinaria felina"
                description="Revisión preventiva y acompañamiento sin prisas."
                onClick={() => openProvider("cats")}
              />
              <CatServiceCard
                image={photos.catLove}
                title="Cuidado en casa"
                description="Compañía, alimentación y juegos mientras estás fuera."
                onClick={() => openProvider("cats")}
              />
            </div>
          </section>
        )}
        <aside className="tip-card">
          <span>
            <Icon name="paw" />
          </span>
          <div>
            <strong>Un pequeño recordatorio</strong>
            <p>Lleva la cartilla de vacunación de Luna a su próxima cita.</p>
          </div>
        </aside>
      </section>
      <BottomNav screen="home" go={go} />
    </main>
  )
}

function ResultsScreen({
  go,
  openProvider,
}: {
  go: (screen: Screen) => void
  openProvider: (audience: Audience) => void
}) {
  const [category, setCategory] = useState("Todos")
  const [nearby, setNearby] = useState(true)
  const [sorted, setSorted] = useState(false)
  return (
    <main className="app-screen">
      <TopBar title="Resultados" back={() => go("home")} />
      <section className="page-content">
        <form
          className="search-box compact"
          onSubmit={(e) => e.preventDefault()}
        >
          <Icon name="search" />
          <input
            defaultValue="Baño para perros"
            aria-label="Modificar búsqueda"
          />
          <button aria-label="Actualizar búsqueda">
            <Icon name="arrow" size={18} />
          </button>
        </form>
        <div className="filter-row">
          {["Todos", "Baño", "Corte", "Veterinaria"].map((item) => (
            <button
              key={item}
              className={category === item ? "selected" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <button
          className="zone-filter"
          onClick={() => setNearby((value) => !value)}
        >
          <Icon name="pin" size={17} /> Zona de atención:{" "}
          <strong>{nearby ? "Cerca de mí" : "Toda la ciudad"}</strong>
          <span>⌄</span>
        </button>
        <div className="results-meta">
          <span>
            <strong>
              {category === "Todos" ? 12 : category === "Baño" ? 5 : 3} lugares
            </strong>{" "}
            encontrados
          </span>
          <button onClick={() => setSorted((value) => !value)}>
            {sorted ? "Más cercanos" : "Mejor calificados"} ⌄
          </button>
        </div>
        <div className="results-list">
          <ProviderCard
            image={photos.featured}
            name="María González"
            service="Spa Canino Guau · Baño y peluquería"
            score="4.9"
            reviews="127 reseñas"
            petTypes={["Perros"]}
            onClick={() => openProvider("dogs")}
          />
          <ProviderCard
            image={photos.walk}
            name="Patas al Parque"
            service="Paseos · Cuidado por horas"
            score="4.8"
            petTypes={["Perros"]}
            onClick={() => openProvider("dogs")}
          />
          <ProviderCard
            image={photos.catFamily}
            name="Huellas & Salud"
            service="Veterinaria · Consulta felina"
            score="4.7"
            petTypes={["Gatos"]}
            onClick={() => openProvider("cats")}
          />
        </div>
      </section>
      <BottomNav screen="results" go={go} />
    </main>
  )
}

function ProviderScreen({
  go,
  audience,
  selectedService,
  onSelectService,
}: {
  go: (screen: Screen) => void
  audience: Audience
  selectedService: ServiceOption
  onSelectService: (service: ServiceOption) => void
}) {
  const cats = audience === "cats"
  return (
    <main className="app-screen">
      <div className="provider-hero">
        <img
          className={cats ? "photo-cat-family" : "photo-featured-hero"}
          src={cats ? photos.catFamily : photos.featured}
          alt={
            cats
              ? "Familia acompañada de su gato"
              : "Mujer acompañada de su perro en Spa Canino Guau"
          }
        />
        <button
          className="icon-button floating-back"
          onClick={() => go("results")}
          aria-label="Volver"
        >
          <Icon name="arrow" />
        </button>
        <span className="provider-hero__badge">Verificado</span>
      </div>
      <section className="page-content provider-detail">
        <span className="eyebrow">
          {cats ? "Cuidado y peluquería felina" : "Baño y peluquería"}
        </span>
        <h1>Spa Canino Guau</h1>
        <div className="provider-summary">
          <Rating score="4.9" reviews="127 reseñas" />
          <span>·</span>
          <span>
            <Icon name="pin" size={15} /> A 1.2 km
          </span>
        </div>
        <p className="lead">
          Cuidado respetuoso y sin prisas para perros y gatos. Trabajamos con
          productos suaves y te contamos cómo se sintió tu mascota.
        </p>
        <div className="owner-card">
          <span className="owner-avatar">MG</span>
          <div>
            <small>Te atenderá</small>
            <strong>María González</strong>
            <p>Estilista canina · 6 años de experiencia</p>
          </div>
        </div>
        <div className="section-heading">
          <h2>Servicios disponibles</h2>
        </div>
        <div className="service-list">
          {servicesByAudience[audience].map((service) => (
            <label key={service.name}>
              <input
                type="radio"
                name="service"
                checked={selectedService.name === service.name}
                onChange={() => onSelectService(service)}
              />
              <span>
                <strong>{service.name}</strong>
                <small>{service.description}</small>
              </span>
              <b>{service.price === 12 ? "$12" : `Desde $${service.price}`}</b>
            </label>
          ))}
        </div>
        <div className="detail-row">
          <Icon name="pin" />
          <div>
            <strong>Zona de atención</strong>
            <p>Col. Jardines, a dos cuadras del parque central</p>
          </div>
        </div>
        <div className="review-card">
          <div>
            <Rating score="5.0" />
            <span>Hace 2 semanas</span>
          </div>
          <p>“Tuvieron mucha paciencia y me explicaron todo el proceso.”</p>
          <small>Reseña verificada · Andrea R.</small>
        </div>
      </section>
      <div className="sticky-action">
        <div>
          <small>{selectedService.name}</small>
          <strong>
            {selectedService.price === 12
              ? "$12"
              : `Desde $${selectedService.price}`}
          </strong>
        </div>
        <Button kind="terracotta" onClick={() => go("request")}>
          Solicitar servicio
        </Button>
      </div>
    </main>
  )
}

function RequestScreen({
  go,
  audience,
  service,
  onCreate,
}: {
  go: (screen: Screen) => void
  audience: Audience
  service: ServiceOption
  onCreate: (appointment: Appointment) => void
}) {
  const cats = audience === "cats"
  const [date, setDate] = useState("2026-06-19")
  const [time, setTime] = useState("10:30")
  const [petName, setPetName] = useState(cats ? "Milo" : "Luna")
  const [notes, setNotes] = useState("")
  const dates = [
    { day: "JUE", label: "18", value: "2026-06-18" },
    { day: "VIE", label: "19", value: "2026-06-19" },
    { day: "SÁB", label: "20", value: "2026-06-20" },
    { day: "DOM", label: "21", value: "2026-06-21" },
  ]
  const times = ["9:00", "10:30", "12:00", "15:30"]
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const normalizedName = petName.trim()
    if (!normalizedName) return
    onCreate({
      id: crypto.randomUUID(),
      audience,
      petName: normalizedName,
      petDescription: cats
        ? "Gato · Atigrado · Adulto"
        : "Perra · Mestiza · Mediana",
      serviceName: service.name,
      price: service.price,
      providerName: "Spa Canino Guau",
      date,
      time,
      notes: notes.trim(),
      status: "pending",
      createdAt: new Date().toISOString(),
    })
  }
  return (
    <main className="app-screen">
      <TopBar title="Detalle del servicio" back={() => go("provider")} />
      <form className="page-content form-page" onSubmit={handleSubmit}>
        <div className="request-provider">
          <img
            className={
              cats ? "photo-cat-thumbnail" : "photo-featured-thumbnail"
            }
            src={cats ? photos.catFamily : photos.featured}
            alt=""
          />
          <div>
            <span className="eyebrow">Tu solicitud</span>
            <h2>Spa Canino Guau</h2>
            <p>
              {service.name} · ${service.price}
            </p>
          </div>
        </div>
        <div className="step-label">
          <span>1</span>
          <div>
            <strong>Elige una fecha</strong>
            <small>Disponibilidad para junio de 2026</small>
          </div>
        </div>
        <div className="date-row">
          {dates.map((item) => (
            <button
              type="button"
              key={item.value}
              className={date === item.value ? "selected" : ""}
              onClick={() => setDate(item.value)}
            >
              <small>{item.day}</small>
              <strong>{item.label}</strong>
            </button>
          ))}
        </div>
        <div className="step-label">
          <span>2</span>
          <div>
            <strong>Elige una hora</strong>
            <small>Duración aproximada: 1 h 30 min</small>
          </div>
        </div>
        <div className="time-grid">
          {times.map((item) => (
            <button
              type="button"
              key={item}
              className={time === item ? "selected" : ""}
              onClick={() => setTime(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="step-label">
          <span>3</span>
          <div>
            <strong>Cuéntanos sobre tu mascota</strong>
          </div>
        </div>
        <div className="pet-summary">
          <span>
            <Icon name="paw" />
          </span>
          <div>
            <strong>{cats ? "Gato" : "Perro"}</strong>
            <p>{cats ? "Atigrado · Adulto" : "Mestiza · Mediana"}</p>
          </div>
        </div>
        <label className="field">
          <span>
            Nombre de la mascota <b aria-hidden="true">*</b>
          </span>
          <input
            value={petName}
            onChange={(event) => setPetName(event.target.value)}
            placeholder="Nombre de la mascota"
            required
          />
        </label>
        <label className="field">
          <span>Observaciones</span>
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={
              cats
                ? "Ej. Milo prefiere que lo cepillen con suavidad…"
                : "Ej. Luna se pone un poco nerviosa con el secador…"
            }
            rows={3}
          />
        </label>
        <aside className="calm-note">
          <Icon name="paw" />
          <p>María leerá tus observaciones antes de confirmar la cita.</p>
        </aside>
        <Button type="submit" full kind="terracotta">
          Solicitar cita para el {date.slice(-2)} a las {time}
        </Button>
      </form>
      <BottomNav screen="results" go={go} />
    </main>
  )
}

function ConfirmationScreen({
  go,
  appointment,
}: {
  go: (screen: Screen) => void
  appointment: Appointment | null
}) {
  if (!appointment) {
    return (
      <main className="app-screen confirmation-screen">
        <section className="confirmation-content">
          <div className="success-mark">
            <Icon name="calendar" size={34} />
          </div>
          <h1>No hay una solicitud reciente.</h1>
          <p className="lead">
            Completa el flujo de servicio para consultar aquí su confirmación.
          </p>
          <Button full onClick={() => go("home")}>
            Volver al inicio
          </Button>
        </section>
      </main>
    )
  }
  const cats = appointment.audience === "cats"
  return (
    <main className="app-screen confirmation-screen">
      <section className="confirmation-content">
        <div className="success-mark">
          <Icon name="check" size={38} />
        </div>
        <span className="eyebrow">Solicitud enviada</span>
        <h1>¡Listo, Mayra!</h1>
        <p className="lead">
          María recibió tu solicitud. Te avisaremos en cuanto confirme la cita.
        </p>
        <article className="ticket">
          <div className="ticket__top">
            <img
              className={
                cats ? "photo-cat-thumbnail" : "photo-featured-thumbnail"
              }
              src={cats ? photos.catFamily : photos.featured}
              alt=""
            />
            <div>
              <span>{appointment.providerName}</span>
              <strong>
                {appointment.serviceName} · ${appointment.price}
              </strong>
            </div>
          </div>
          <div className="ticket__line">
            <Icon name="calendar" />
            <div>
              <small>Fecha</small>
              <strong>{formatAppointmentDate(appointment.date)}</strong>
            </div>
          </div>
          <div className="ticket__line">
            <Icon name="clock" />
            <div>
              <small>Hora</small>
              <strong>{formatAppointmentTime(appointment.time)}</strong>
            </div>
          </div>
          <div className="ticket__line">
            <Icon name="paw" />
            <div>
              <small>Mascota</small>
              <strong>
                {appointment.petName} · {cats ? "Gato" : "Perro"}
              </strong>
            </div>
          </div>
          {appointment.notes && (
            <div className="ticket__line">
              <Icon name="check" />
              <div>
                <small>Observaciones</small>
                <strong>{appointment.notes}</strong>
              </div>
            </div>
          )}
          <div className="ticket__status">
            <span></span>Pendiente de confirmación
          </div>
        </article>
        <Button full onClick={() => go("home")}>
          Volver al inicio
        </Button>
        <Button full kind="ghost" onClick={() => go("appointments")}>
          Ver mis citas
        </Button>
      </section>
    </main>
  )
}

const statusLabels: Record<AppointmentStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  completed: "Completada",
}

function AppointmentsScreen({
  go,
  appointments,
  openAppointment,
}: {
  go: (screen: Screen) => void
  appointments: Appointment[]
  openAppointment: (appointment: Appointment) => void
}) {
  const [tab, setTab] = useState<"upcoming" | "history">("upcoming")
  const groups = splitAppointments(appointments)
  const visible = tab === "upcoming" ? groups.upcoming : groups.history
  return (
    <main className="app-screen">
      <TopBar title="Mis citas" />
      <section className="page-content">
        <div className="segmented">
          <button
            className={tab === "upcoming" ? "active" : ""}
            onClick={() => setTab("upcoming")}
          >
            Próximas <span>{groups.upcoming.length}</span>
          </button>
          <button
            className={tab === "history" ? "active" : ""}
            onClick={() => setTab("history")}
          >
            Historial <span>{groups.history.length}</span>
          </button>
        </div>
        <div className="section-heading">
          <h2>{tab === "upcoming" ? "Próximas citas" : "Citas anteriores"}</h2>
        </div>
        {visible.map((appointment, index) => (
          <article
            className={`appointment ${
              index === 0 && tab === "upcoming" ? "featured" : ""
            }`}
            key={appointment.id}
          >
            <div className="appointment__date">
              <strong>{appointment.date.slice(-2)}</strong>
              <span>{appointmentMonth(appointment.date)}</span>
            </div>
            <div className="appointment__main">
              <div className={`status status--${appointment.status}`}>
                {statusLabels[appointment.status]}
              </div>
              <h3>{appointment.serviceName}</h3>
              <p>
                {appointment.providerName} ·{" "}
                {formatAppointmentTime(appointment.time)}
              </p>
              <span>
                <Icon name="paw" size={14} /> {appointment.petName}
              </span>
            </div>
            <button
              onClick={() => openAppointment(appointment)}
              aria-label={`Ver detalle de ${appointment.petName}`}
            >
              ›
            </button>
          </article>
        ))}
        <aside className="empty-helper">
          <span>
            <Icon name="calendar" />
          </span>
          <div>
            <strong>
              {visible.length
                ? "Todo bajo control"
                : tab === "upcoming"
                  ? "No tienes próximas citas"
                  : "No tienes citas anteriores"}
            </strong>
            <p>
              {visible.length
                ? "Te recordaremos cada cita con anticipación."
                : "Tus solicitudes aparecerán aquí después de completar el flujo."}
            </p>
          </div>
        </aside>
      </section>
      <BottomNav screen="appointments" go={go} />
    </main>
  )
}

function DesignSystem({ go }: { go: (screen: Screen) => void }) {
  return (
    <main className="system-screen">
      <section className="system-hero">
        <Logo light />
        <span>UI KIT · V1.0</span>
        <h1>
          El cuidado se siente
          <br />
          en cada detalle.
        </h1>
        <p>
          Un sistema visual cálido, sereno y profesional para crear confianza
          entre personas que aman y cuidan animales.
        </p>
        <Button kind="terracotta" onClick={() => go("login")}>
          Explorar prototipo
        </Button>
      </section>
      <section className="system-grid">
        <article className="system-block colors">
          <div className="block-title">
            <span>01</span>
            <h2>Paleta natural</h2>
          </div>
          <div className="swatches">
            <span className="forest">
              <b>Bosque</b>
              <small>#24483F</small>
            </span>
            <span className="sage">
              <b>Salvia</b>
              <small>#A8B9A1</small>
            </span>
            <span className="cream">
              <b>Crema</b>
              <small>#F8F5EF</small>
            </span>
            <span className="terra">
              <b>Terracota</b>
              <small>#C9795B</small>
            </span>
            <span className="yellow">
              <b>Sol suave</b>
              <small>#E9C879</small>
            </span>
          </div>
        </article>
        <article className="system-block type">
          <div className="block-title">
            <span>02</span>
            <h2>Tipografía</h2>
          </div>
          <div className="type-sample">
            <span>Fraunces · Títulos</span>
            <strong>
              Cuidado que
              <br />
              da tranquilidad.
            </strong>
            <p>DM Sans · Interfaz y lectura</p>
            <small>Clara, cercana y accesible en todos los tamaños.</small>
          </div>
        </article>
        <article className="system-block components">
          <div className="block-title">
            <span>03</span>
            <h2>Componentes</h2>
          </div>
          <div className="button-samples">
            <Button>Acción principal</Button>
            <Button kind="secondary">Secundario</Button>
            <Button kind="ghost">Acción ligera</Button>
          </div>
          <Field label="Campo de ejemplo" placeholder="Escribe aquí…" />
          <div className="tag-row">
            <PetTag type="Perros" />
            <PetTag type="Gatos" />
            <Rating reviews="38" />
          </div>
        </article>
        <article className="system-block icons">
          <div className="block-title">
            <span>04</span>
            <h2>Categorías</h2>
          </div>
          <div className="icon-samples">
            <span>
              <Icon name="bath" />
              <b>Baño</b>
            </span>
            <span>
              <Icon name="cut" />
              <b>Corte</b>
            </span>
            <span>
              <Icon name="medical" />
              <b>Veterinaria</b>
            </span>
            <span>
              <Icon name="walk" />
              <b>Paseo</b>
            </span>
          </div>
        </article>
        <article className="system-block card-sample">
          <div className="block-title">
            <span>05</span>
            <h2>Tarjeta de proveedor</h2>
          </div>
          <ProviderCard
            image={photos.spa}
            name="Spa Canino Guau"
            service="Baño y peluquería"
            score="4.9"
            onClick={() => go("provider")}
          />
        </article>
        <article className="system-block states">
          <div className="block-title">
            <span>06</span>
            <h2>Estados y navegación</h2>
          </div>
          <div className="state-row">
            <span className="status status--pending">Pendiente</span>
            <span className="status status--confirmed">Confirmada</span>
            <span className="state-error">Requiere atención</span>
          </div>
          <div className="nav-sample">
            <span className="active">
              <Icon name="home" />
              Inicio
            </span>
            <span>
              <Icon name="search" />
              Buscar
            </span>
            <span>
              <Icon name="calendar" />
              Citas
            </span>
          </div>
        </article>
      </section>
    </main>
  )
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("login")
  const [audience, setAudience] = useState<Audience>("dogs")
  const [selectedService, setSelectedService] = useState<ServiceOption>(
    servicesByAudience.dogs[0],
  )
  const [appointments, setAppointments] =
    useState<Appointment[]>(loadAppointments)
  const [activeAppointment, setActiveAppointment] =
    useState<Appointment | null>(null)
  const go = (next: Screen) => {
    setScreen(next)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }
  const openProvider = (nextAudience: Audience) => {
    setAudience(nextAudience)
    setSelectedService(servicesByAudience[nextAudience][0])
    go("provider")
  }
  const createAppointment = (appointment: Appointment) => {
    setAppointments((current) => {
      const updated = [...current, appointment]
      persistAppointments(updated)
      return updated
    })
    setActiveAppointment(appointment)
    go("confirmation")
  }
  const openAppointment = (appointment: Appointment) => {
    setAudience(appointment.audience)
    setSelectedService(
      servicesByAudience[appointment.audience].find(
        (service) => service.name === appointment.serviceName,
      ) ?? servicesByAudience[appointment.audience][0],
    )
    go("provider")
  }
  const renderScreen = () => {
    switch (screen) {
      case "login":
        return <AuthScreen mode="login" go={go} />
      case "register":
        return <AuthScreen mode="register" go={go} />
      case "home":
        return <HomeScreen go={go} openProvider={openProvider} />
      case "results":
        return <ResultsScreen go={go} openProvider={openProvider} />
      case "provider":
        return (
          <ProviderScreen
            go={go}
            audience={audience}
            selectedService={selectedService}
            onSelectService={setSelectedService}
          />
        )
      case "request":
        return (
          <RequestScreen
            go={go}
            audience={audience}
            service={selectedService}
            onCreate={createAppointment}
          />
        )
      case "confirmation":
        return <ConfirmationScreen go={go} appointment={activeAppointment} />
      case "appointments":
        return (
          <AppointmentsScreen
            go={go}
            appointments={appointments}
            openAppointment={openAppointment}
          />
        )
      case "system":
        return <DesignSystem go={go} />
    }
  }
  return (
    <div className="prototype-shell">
      <aside className="frame-map">
        <div>
          <Logo />
          <p>Prototipo navegable</p>
        </div>
        <nav>
          {screenNames.map((item, index) => (
            <div key={item.id}>
              {(index === 0 || screenNames[index - 1].group !== item.group) && (
                <small>{item.group}</small>
              )}
              <button
                className={screen === item.id ? "active" : ""}
                onClick={() => go(item.id)}
              >
                {item.label}
                <span>↗</span>
              </button>
            </div>
          ))}
        </nav>
        <footer>
          <span></span>
          {screenNames.length - 1} pantallas del recorrido conectadas
        </footer>
      </aside>
      <div
        className={`prototype-stage ${
          screen === "system" ? "prototype-stage--wide" : ""
        }`}
      >
        <div className="frame-label">
          {screenNames.find((item) => item.id === screen)?.label}
        </div>
        <div className="device-frame">{renderScreen()}</div>
      </div>
    </div>
  )
}
