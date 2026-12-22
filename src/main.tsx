import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ShoppingBasket,
  CookingPot,
  Sandwich,
  Salad,
  Carrot,
  Soup,
  Beef,
  Fish,
  CakeSlice,
  Egg,
  Plus,
  Minus,
  X,
  Menu,
  MapPin,
  Search,
  ArrowRight,
  Trash2,
  Check,
  Instagram,
  Facebook,
  Phone,
  Clock,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import "@fontsource-variable/fraunces/wght.css";
import "@fontsource-variable/dm-sans/wght.css";
import { products, categories, type Product } from "./products";
import {
  type Line,
  key,
  details,
  total,
  restore,
  money,
  whatsapp,
  orderUrl,
} from "./order";
import "@fontsource-variable/fraunces/wght-italic.css";
import "./style.css";

const assets = { logo: "/images/logo.png", shop: "" };
function WA() {
  return (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        stroke="currentColor"
        strokeWidth="1.8"
        d="M4 17a10 10 0 1 1 3 3l-5 2z"
      />
      <path
        fill="currentColor"
        d="M8 6q-4 2 1 8t9 2l.2-2-4-1.6-1.4 1.6q-2.8-1-4-4L10 9 9 6z"
      />
    </svg>
  );
}
function Counter({ n, set }: { n: number; set: (n: number) => void }) {
  return (
    <div className="counter">
      <button
        type="button"
        disabled={n === 1}
        aria-label="Disminuir cantidad"
        onClick={() => set(n - 1)}
      >
        <Minus />
      </button>
      {n}
      <button
        type="button"
        aria-label="Aumentar cantidad"
        onClick={() => set(n + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}
function Dish({ p, add }: { p: Product; add: (l: Line) => void }) {
  const [format, F] = useState(0),
    [qty, Q] = useState(1),
    [added, A] = useState(false);
  useEffect(() => {
    if (added) {
      const id = setTimeout(() => A(false), 1400);
      return () => clearTimeout(id);
    }
  }, [added]);
  return (
    <article>
      <img src={p.photo} alt="" width="134" height="104" loading="lazy" />
      <div className="description">
        <h4>
          {p.title}
          {p.formats[0].label === "litro" && " (1 L)"}
        </h4>
      </div>
      <div className="prices">
        {p.formats.length === 1 ? (
          <b>{money(p.formats[0].price)}</b>
        ) : (
          p.formats.map((f, i) => (
            <button key={i} aria-pressed={i === format} onClick={() => F(i)}>
              {i ? "1 kg" : "¼ kg"} · <b>{money(f.price)}</b>
            </button>
          ))
        )}
      </div>
      <div className="buy">
        <Counter n={qty} set={Q} />
        <button
          className="add"
          aria-label={"Añadir " + p.title}
          onClick={() => {
            add({ name: p.name, variant: p.variant, format, qty });
            Q(1);
            A(true);
          }}
        >
          {added ? <Check /> : <Plus />}
          <span>{added ? "Añadido" : "Añadir"}</span>
        </button>
      </div>
    </article>
  );
}
const icons = [
  Egg,
  Sandwich,
  Salad,
  Carrot,
  CookingPot,
  Soup,
  Beef,
  Fish,
  CakeSlice,
];
const clean = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
function Catalog({ add }: { add: (l: Line) => void }) {
  const [query, S] = useState(""),
    [active, setActive] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const found = products.filter((p) =>
    clean(p.category + " " + p.title).includes(clean(query.trim())),
  );
  useEffect(() => {
    function track() {
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>(".category"),
      );
      const current =
        sections
          .filter(
            (el) =>
              el.getBoundingClientRect().top <= (innerWidth > 800 ? 205 : 145),
          )
          .pop() || sections[0];
      if (current) setActive(Number(current.dataset.id));
    }
    track();
    window.addEventListener("scroll", track, { passive: true });
    return () => window.removeEventListener("scroll", track);
  }, [query]);
  useEffect(() => {
    const bar = strip.current,
      link = bar?.children[active] as HTMLElement;
    if (bar && link)
      bar.scrollLeft =
        link.offsetLeft - (bar.clientWidth - link.clientWidth) / 2;
  }, [active]);
  return (
    <section id="carta" className="wrap">
      <div className="row heading">
        <h2>Nuestra carta</h2>
        <label className="search">
          <Search />
          <input
            type="search"
            aria-label="Buscar platos"
            placeholder="Buscar un plato..."
            value={query}
            onChange={(e) => S(e.target.value)}
          />
        </label>
      </div>
      <p className="notice">
        Fotografías ilustrativas generadas con IA. La presentación real puede
        variar.
      </p>
      <div className="shortcuts">
        <button
          aria-label="Categorías anteriores"
          onClick={() => strip.current?.scrollBy({ left: -300 })}
        >
          <ChevronLeft />
        </button>
        <div ref={strip}>
          {categories.map((c, i) => {
            const Icon = icons[i];
            return (
              <a
                key={c}
                href={"#grupo-" + i}
                aria-current={active === i ? "location" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  S("");
                  requestAnimationFrame(() =>
                    document.getElementById("grupo-" + i)?.scrollIntoView(),
                  );
                }}
              >
                <Icon />
                {c}
              </a>
            );
          })}
        </div>
        <button
          aria-label="Más categorías"
          onClick={() => strip.current?.scrollBy({ left: 300 })}
        >
          <ChevronRight />
        </button>
      </div>
      {categories.map((c, i) => {
        const Icon = icons[i],
          list = found.filter((p) => p.category === c);
        return (
          list.length > 0 && (
            <div className="category" key={c} id={"grupo-" + i} data-id={i}>
              <h3>
                <Icon />
                {c}
              </h3>
              {list.map((p) => (
                <Dish p={p} key={p.title} add={add} />
              ))}
            </div>
          )
        );
      })}
      {!found.length && (
        <p>No encontramos ese plato. Prueba con otro nombre.</p>
      )}
    </section>
  );
}
function Contacts() {
  return (
    <div className="contacts">
      <span>
        <MapPin />
        Calle Alejandro Sawa, nº 1, Sevilla
      </span>
      <span>
        <Clock />
        Lunes a sábado, de 9:00 a 16:00
      </span>
      <a href="tel:+34954672742">
        <Phone />
        954 672 742
      </a>
      <a href={whatsapp}>
        <WA />
        WhatsApp · 681 120 852
      </a>
      <div>
        <a href="https://www.instagram.com/estacomotegustacomidascaseras/">
          <Instagram />
          Instagram
        </a>
        <a href="https://www.facebook.com/p/EST%C3%81-COMO-TE-GUSTA-61597255194241/">
          <Facebook />
          Facebook
        </a>
      </div>
    </div>
  );
}
const nav = (
  <>
    <a href="#inicio">Inicio</a>
    <a href="#carta">Nuestra carta</a>
    <a href="#pedir">Cómo pedir</a>
    <a href="#contacto">Contacto</a>
  </>
);
function App() {
  const [lines, L] = useState(restore),
    [menu, M] = useState(false),
    [error, E] = useState(""),
    [saved, B] = useState(true);
  const panel = useRef<HTMLDialogElement>(null);
  const count = lines.reduce((s, l) => s + l.qty, 0),
    amount = money(total(lines));
  function change(l: Line, qty: number) {
    L((old) =>
      old
        .map((x) => (key(x) === key(l) ? { ...x, qty } : x))
        .filter((x) => x.qty),
    );
  }
  function add(l: Line) {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document
        .querySelectorAll(".basket b,.mobile svg")
        .forEach((el) =>
          el.animate(
            [
              { transform: "scale(1)" },
              { transform: "scale(1.35) rotate(-8deg)" },
              { transform: "scale(1)" },
            ],
            { duration: 320 },
          ),
        );
    }
    L((old) =>
      old.some((x) => key(x) === key(l))
        ? old.map((x) => (key(x) === key(l) ? { ...x, qty: x.qty + l.qty } : x))
        : [...old, l],
    );
  }
  useEffect(() => {
    try {
      localStorage.setItem("pedido-v1", JSON.stringify(lines));
      B(true);
    } catch {
      B(false);
    }
  }, [lines]);
  function open() {
    M(false);
    panel.current?.showModal();
    panel.current?.scrollTo(0, 0);
  }
  return (
    <div id="inicio">
      <header>
        <div className="wrap row">
          <nav className={menu ? "visible" : ""} onClick={() => M(false)}>
            {nav}
          </nav>
          <button
            className="basket"
            aria-label={"Ver mi pedido, " + count + " productos"}
            onClick={open}
          >
            <ShoppingBasket />
            <b aria-live="polite">{count}</b>
          </button>
          <a
            className="btn order"
            href="#carta"
            onClick={(e) => {
              if (count) {
                e.preventDefault();
                open();
              }
            }}
          >
            Haz tu pedido
          </a>
          <button
            className="hamb"
            aria-label="Menú"
            aria-expanded={menu}
            onClick={() => M(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <div className="hero">
          <div className="wrap">
            <div>
              <small>
                <MapPin size={17} /> Sevilla · Comida para llevar
              </small>
              <h1>
                Está Como
                <br />
                <em>Te Gusta</em>
              </h1>
              <img className="heroLogo" src={assets.logo} width="204" height="204" alt="Logotipo de Está Como Te Gusta" />
              <p>¡Todo casero, todo con cariño!</p>
              <div className="actions">
                <a className="btn" href="#carta">
                  Ver nuestra carta <ArrowRight />
                </a>
                <a className="btn outline" href={whatsapp}>
                  <WA /> Pedir por WhatsApp
                </a>
              </div>
            </div>
            <img
              src="/portada.webp"
              fetchPriority="high"
              alt="Croquetas, tortilla y carrillada para llevar. Imagen ilustrativa generada con IA."
            />
          </div>
        </div>
        <section id="pedir">
          <div className="wrap">
            <h2>¡Así de fácil es comer casero!</h2>
            <ol>
              {[
                [
                  "elige",
                  "Elige tus platos",
                  "Explora la carta y encuentra lo que te apetece hoy.",
                ],
                [
                  "lista",
                  "Prepara tu lista",
                  "Elige el formato y la cantidad de cada plato.",
                ],
                [
                  "envia",
                  "Envía tu pedido",
                  "Indica cuándo quieres recogerlo y envíanos la lista por WhatsApp.",
                ],
                [
                  "recoge",
                  "Pasa a recogerlo",
                  "Espera nuestra confirmación y ven a la tienda a la hora acordada.",
                ],
              ].map(([img, title, text]) => (
                <li key={img}>
                  <img src={"/pasos/" + img + ".webp"} alt="" />
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <Catalog add={add} />
        <section className="wrap info" id="contacto">
          <div>
            <h2>Conócenos</h2>
            <p>
              En Está Como Te Gusta queremos ponértelo fácil. Disfruta de tus
              platos caseros favoritos sin tener que cocinar. Elige entre
              nuestra variedad de comidas y encarga lo que más te apetezca.
            </p>
            {assets.shop && (
              <img src={assets.shop} alt="Nuestro establecimiento en Sevilla" />
            )}
          </div>
          <div>
            <h2>Contacto</h2>
            <Contacts />
            <a
              className="btn"
              href="https://www.google.com/maps/search/?api=1&query=Calle+Alejandro+Sawa+1+Sevilla"
            >
              Cómo llegar <ArrowRight />
            </a>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap">
          <div>
            <strong className="brand">Está Como Te Gusta</strong>
            <p>¡Todo casero, todo con cariño!</p>
          </div>
          <nav>{nav}</nav>
          <Contacts />
        </div>
      </footer>
      <button className="mobile" onClick={open}>
        <ShoppingBasket />
        {count} · {amount}
        <b>Ver mi pedido</b>
      </button>
      <dialog
        ref={panel}
        aria-labelledby="pedido"
        onClick={(e) => {
          if (e.target === panel.current) panel.current.close();
        }}
      >
        <div className="inside">
          <div className="cartHead">
            <img src="/pasos/bolsa.webp" alt="" />
            <h2 id="pedido">Mi lista de la compra</h2>
            <button aria-label="Cerrar" onClick={() => panel.current?.close()}>
              <X />
            </button>
          </div>
          {!saved && (
            <p role="alert">Este navegador no permite guardar la lista.</p>
          )}
          {!count ? (
            <div className="noItems">
              <img src="/pasos/vacia.webp" alt="" />
              <h3>Tu lista está vacía</h3>
              <p>¿Qué te apetece comer hoy?</p>
              <a
                className="btn"
                href="#carta"
                onClick={() => panel.current?.close()}
              >
                Ver nuestra carta
              </a>
            </div>
          ) : (
            <>
              {lines.map((l) => {
                const d = details(l);
                return (
                  <div className="line" key={key(l)}>
                    <img src={d.photo} alt="" />
                    <div className="lineBody">
                      <div className="row">
                        <strong>{d.title}</strong>
                        <button
                          aria-label={"Eliminar " + d.title}
                          onClick={async (e) => {
                            const row = e.currentTarget.closest(".line")!;
                            if (
                              !matchMedia("(prefers-reduced-motion: reduce)")
                                .matches
                            ) {
                              await row.animate(
                                [
                                  { opacity: 1 },
                                  { opacity: 0, transform: "translateX(15px)" },
                                ],
                                { duration: 155 },
                              ).finished;
                            }
                            change(l, 0);
                          }}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                      <span>
                        {d.label === "unidad"
                          ? ""
                          : (d.label === "250 g"
                              ? "¼ kg"
                              : d.label === "litro"
                                ? "1 L"
                                : d.label) + " · "}
                        {money(d.price)}
                      </span>
                      <div className="row">
                        <Counter n={l.qty} set={(n) => change(l, n)} />
                        <b key={l.qty}>{money(d.sum)}</b>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div className="cartLinks">
                <button
                  onClick={() => {
                    panel.current?.close();
                    const menu = document
                      .getElementById("carta")!
                      .getBoundingClientRect();
                    if (menu.top > innerHeight / 2 || menu.bottom < 180)
                      document.getElementById("carta")?.scrollIntoView();
                  }}
                >
                  Seguir eligiendo platos
                </button>
                <button
                  className="empty"
                  onClick={() => {
                    if (confirm("¿Vaciar la lista de compra?")) L([]);
                  }}
                >
                  Vaciar lista
                </button>
              </div>
              <h3 className="row cartTotal">
                Total estimado <span aria-live="polite">{amount}</span>
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = new FormData(e.currentTarget);
                  const date = String(data.get("date")),
                    time = String(data.get("time"));
                  const now = new Date().toLocaleString("sv-SE", {
                    timeZone: "Europe/Madrid",
                  });
                  if (
                    new Date(date + "T12:00").getDay() === 0 ||
                    date + " " + time < now.slice(0, 16)
                  ) {
                    E("Elige una fecha y hora futuras de lunes a sábado.");
                    return;
                  }
                  E("");
                  window.open(
                    orderUrl(lines, data),
                    "_blank",
                    "noopener,noreferrer",
                  );
                }}
              >
                <label>
                  Nombre
                  <input
                    name="name"
                    required
                    pattern=".*\S.*"
                    autoComplete="given-name"
                  />
                </label>
                <div className="row">
                  <label>
                    Fecha de recogida
                    <input
                      required
                      type="date"
                      name="date"
                      min={new Date().toLocaleDateString("sv-SE", {
                        timeZone: "Europe/Madrid",
                      })}
                    />
                  </label>
                  <label>
                    Hora de recogida
                    <input
                      name="time"
                      type="time"
                      required
                      min="09:00"
                      max="16:00"
                    />
                  </label>
                </div>
                <span>
                  De lunes a sábado, de 9:00 a 16:00. Fecha y hora pendientes de
                  confirmación.
                </span>
                <label>
                  Observaciones
                  <textarea name="notes" />
                </label>
                {error && <strong role="alert">{error}</strong>}
                <p>
                  Los platos están sujetos a disponibilidad. Te confirmaremos el
                  pedido a través de WhatsApp.
                </p>
                <button className="btn">
                  <WA />
                  Enviar pedido por WhatsApp
                </button>
              </form>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
