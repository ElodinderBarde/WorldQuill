import { useState } from 'react';
import { LANDING_FEATURES, iconOf, screenshotOf } from '../adapter/landingContent.js';
import ContactForm from './ContactForm.jsx';
import './Landing.css';

/** A screenshot of the operator (public/landing); without the file the frame disappears. */
function Screenshot({ feature }) {
    const [missing, setMissing] = useState(false);
    if (missing) return null;
    return (
        <img className="landing-feature__screenshot" src={screenshotOf(feature)} alt={`Ansicht: ${feature.title}`}
             loading="lazy" onError={() => setMissing(true)} />
    );
}

/**
 * Info part of the landing page below the login card: functions with images and the contact form.
 * @param {{ contactAvailable: boolean }} props contactAvailable: the server sends mail (else no form)
 */
export default function LandingSections({ contactAvailable }) {
    return (
        <div className="landing auth-scope">
            <section className="landing-section" aria-labelledby="landing-features-title">
                <h2 id="landing-features-title">Was RealmQuill kann</h2>
                <p className="landing-lead">
                    RealmQuill ist ein Werkzeug für Spielleiter von Pen-&amp;-Paper-Rollenspielen: Welt, Orte, Personen und Abenteuer an
                    einem Ort, vorbereitet am Schreibtisch und griffbereit am Spieltisch.
                </p>
                <ul className="landing-features">
                    {LANDING_FEATURES.map((feature) => (
                        <li key={feature.key} className="landing-feature">
                            <img className="landing-feature__icon" src={iconOf(feature)} alt="" width="56" height="56" />
                            <h3>{feature.title}</h3>
                            <p>{feature.text}</p>
                            <Screenshot feature={feature} />
                        </li>
                    ))}
                </ul>
            </section>
            {contactAvailable && (
                <section className="landing-section landing-section--contact" aria-labelledby="landing-contact-title">
                    <h2 id="landing-contact-title">Registrierungscode anfragen</h2>
                    <p>RealmQuill ist in einer geschlossenen Testphase. Für ein eigenes Konto brauchst du einen Registrierungscode.</p>
                    <ContactForm />
                </section>
            )}
        </div>
    );
}
