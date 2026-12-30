import Image from "next/image";
import Link from "next/link";
import { currentUser, homeFor } from "@/modules/auth/session.ts";
import { listServices } from "@/modules/catalog/service.ts";
import { TermsDialog } from "@/modules/legal/TermsDialog";
import { Cartilla } from "@/modules/pets/Cartilla";
import type { Pet } from "@/modules/pets/domain.ts";
import { CLINIC } from "@/shared/clinic.ts";
import { getDb } from "@/shared/db/connection.ts";
import { formatMoney } from "@/shared/format.ts";
import { Logo } from "@/shared/ui/Logo";
import { Cares } from "./_landing/Cares";

const EXAMPLE: Pet = {
  id: 0, owner_id: 0, name: "Bruno", species: "Perro", breed: "Bulldog francés", coat: "Corto, café claro",
  size: "small", weight_kg: 7.8, birth_date: "2025-01-15", notes: "", locked: true,
};

export default async function Home() {
  const user = await currentUser();
  const services = listServices(getDb());
  const accountHref = user ? homeFor(user) : "/registro";
  return (
    <>
      <header className="site-header">
        <Logo />
        <nav aria-label="Principal">
          <a href="#quienes-somos">Quiénes somos</a>
          <a href="#que-hacemos">Qué hacemos</a>
          <a href="#cuidados">Cuidados</a>
          <a href="#agenda">Agenda tu cita</a>
        </nav>
        <Link className="button button-small" href={user ? homeFor(user) : "/ingresar"}>
          {user ? "Mi cuenta" : "Iniciar sesión"}
        </Link>
      </header>

      <main>
        <section className="hero" id="inicio">
          <div className="hero-photo">
            <Image src="/images/bulldog.jpg" alt="Cachorro bulldog francés con sudadera amarilla" fill sizes="(max-width: 800px) 100vw, 55vw" priority />
          </div>
          <div className="hero-text">
            <h1>Su ficha y su cita, listas antes de salir de casa</h1>
            <p>Registra a tu mascota, elige el horario que te acomode y conoce el costo aproximado de su consulta.</p>
            <div className="hero-actions">
              <Link className="button button-sun" href={accountHref}>{user ? "Ir a mi cuenta" : "Crear cuenta"}</Link>
              <a className="phone-link" href={CLINIC.phoneHref}>o llama al {CLINIC.phone}</a>
            </div>
          </div>
          <div className="hero-card"><Cartilla pet={EXAMPLE} today="2026-03-01" /></div>
        </section>

        <section className="section about" id="quienes-somos">
          <div>
            <h2>Quiénes somos</h2>
            <p className="lead">Somos una veterinaria de barrio que atiende a cada mascota por su nombre.</p>
            <p>Antes de la consulta leemos su ficha: cuánto pesa, qué edad tiene, qué la pone nerviosa. Así usamos el tiempo contigo para revisarla con calma y no para llenar papeles.</p>
            <p>Cuando confirmamos sus datos, la ficha queda sellada. Solo Administración puede corregirla, para que su información médica sea siempre confiable.</p>
          </div>
          <div className="about-photo">
            <Image src="/images/consulta.jpg" alt="Una persona acaricia a un gato atigrado junto a la ventana" fill sizes="(max-width: 800px) 100vw, 50vw" />
          </div>
        </section>

        <section className="section services" id="que-hacemos">
          <h2>Qué hacemos</h2>
          <div className="services-grid">
            <div className="services-photo">
              <Image src="/images/estetica.jpg" alt="Un golden retriever durante su baño" fill sizes="(max-width: 800px) 100vw, 35vw" />
            </div>
            <ul>
              {services.map((service) => (
                <li key={service.id}>
                  <h3>{service.name}</h3>
                  <p>{service.description}</p>
                  <strong>{service.price_by_size ? "Desde " : ""}{formatMoney(service.base_price_cents)}</strong>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section" id="cuidados">
          <h2>Cuidados para cada mascota</h2>
          <Cares />
        </section>

        <section className="booking" id="agenda">
          <div className="booking-inner">
            <h2>Agenda tu cita</h2>
            <div className="booking-options">
              <div>
                <h3>Desde tu cuenta</h3>
                <ul>
                  <li>Ves los horarios libres y eliges el tuyo.</li>
                  <li>Consultas el costo aproximado antes de venir.</li>
                  <li>Tienes las fichas y citas de todas tus mascotas en un solo lugar.</li>
                </ul>
                <Link className="button button-sun" href={accountHref}>{user ? "Ir a mi cuenta" : "Crear cuenta"}</Link>
                {!user && <p>¿Ya tienes una? <Link href="/ingresar">Iniciar sesión</Link></p>}
              </div>
              <div>
                <h3>Por teléfono</h3>
                <a className="big-phone" href={CLINIC.phoneHref}>{CLINIC.phone}</a>
                <p>Registramos a tu mascota por ti y te damos un código para <Link href="/activar">activar tu cuenta</Link> cuando quieras.</p>
                <p>Lunes a viernes de 9:00 a 19:00. Sábado de 9:00 a 14:00.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <p>PetFriend es un proyecto de portafolio. La clínica, los precios y el teléfono son ficticios.</p>
        <p>Fotografías de Unsplash.</p>
        <TermsDialog label="Términos y condiciones" />
      </footer>
    </>
  );
}
