'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import { localizedPath } from '@/i18n/paths'

const editorial = 'var(--font-editorial), serif'
const bordeaux = '#6B1A2A'

export default function AgeGate({ currentLocale }: { currentLocale: string }) {
    const [visible, setVisible] = useState(true)
    const [ready, setReady] = useState(false)
    const [hovering, setHovering] = useState<string | null>(null)
    const lang = currentLocale === 'en' ? 'en' : 'fr'

    useEffect(() => {
        setReady(true)
        try {
            const confirmed = sessionStorage.getItem('age-confirmed')
            sessionStorage.removeItem('age-lang')
            setVisible(confirmed !== 'true')
        } catch {
            // Keep verification available when session storage is disabled.
        }
    }, [])

    function confirm() {
        try {
            sessionStorage.setItem('age-confirmed', 'true')
        } catch {
            // Verification still works for this page when storage is unavailable.
        }
        document.documentElement.dataset.ageConfirmed = 'true'
        setVisible(false)
        window.dispatchEvent(new Event('dyane-age-confirmed'))
    }

    function deny() {
        window.location.href = 'https://www.google.com'
    }

    if (!visible) return null

    const t = {
        headline: lang === 'fr'
            ? <span>Cette Maison est réservée<br />aux personnes majeures.</span>
            : <span>This Maison is reserved<br />for those of legal age.</span>,
        sub: lang === 'fr' ? 'Veuillez confirmer pour continuer.' : 'Please confirm to continue.',
        yes: lang === 'fr' ? "J'ai l'âge légal" : 'I Am of Legal Age',
        no: lang === 'fr' ? "Je n'ai pas l'âge légal" : 'I Am Not of Legal Age',
        legal: lang === 'fr'
            ? <>En accédant, vous confirmez être majeur et pouvez consulter notre <a href={localizedPath(lang, '/confidentialite')} style={{ color: '#999', textDecoration: 'underline' }}>Politique de confidentialité</a>.</>
            : <>By entering, you confirm you are of legal drinking age and can read our <a href={localizedPath(lang, '/confidentialite')} style={{ color: '#999', textDecoration: 'underline' }}>Privacy Policy</a>.</>,
    }

    return (
        <>
            <style>{`
                html[data-age-confirmed="true"] [data-age-gate] { display: none; }
                @media (max-width: 768px) {
                    .agegate-card {
                        padding: 28px 24px 24px !important;
                        margin: 16px !important;
                        width: calc(100% - 32px) !important;
                    }
                    .agegate-logo { height: 70px !important; margin-bottom: 20px !important; }
                    .agegate-headline { font-size: 20px !important; margin-bottom: 8px !important; }
                    .agegate-sub { font-size: 11px !important; margin-bottom: 20px !important; }
                    .agegate-btn { padding: 12px 16px !important; font-size: 10px !important; }
                    .agegate-legal { font-size: 9px !important; margin-top: 18px !important; }
                }
            `}</style>
            <div data-age-gate role="dialog" aria-modal="true" aria-labelledby="age-gate-headline" style={{
                position: 'fixed', inset: 0, zIndex: 9999,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: '#0d0d0d',
            }}>
                <Image
                    src="https://res.cloudinary.com/dazhkrimv/image/upload/v1788728025/dyane-paris-maison-art-liquide-campagne-noir-blanc.png"
                    alt=""
                    fill
                    priority
                    sizes="100vw"
                    aria-hidden="true"
                    style={{ objectFit: 'cover', objectPosition: 'center' }}
                />
                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.55)' }} />

                <div className="agegate-card" style={{
                    position: 'relative',
                    background: '#fff',
                    width: '100%',
                    maxWidth: '480px',
                    padding: '48px 44px 36px',
                    textAlign: 'center',
                    boxShadow: '0 40px 100px rgba(0,0,0,0.3)',
                }}>
                    {/* Logo */}
                    <div style={{ marginBottom: '36px' }}>
                        <Image
                            className="agegate-logo"
                            src="/LogoDYANE_blanc.png"
                            alt="Dyane Paris"
                            width={1554}
                            height={1389}
                            priority
                            sizes="110px"
                            style={{ height: '110px', width: 'auto', display: 'inline-block', filter: 'invert(1)' }}
                        />
                    </div>

                    {/* Headline */}
                    <h2 id="age-gate-headline" className="agegate-headline" style={{
                        fontFamily: editorial,
                        fontSize: 'clamp(20px, 3.5vw, 28px)',
                        fontWeight: 400,
                        lineHeight: 1.45,
                        color: '#111',
                        marginBottom: '12px',
                        letterSpacing: '0.02em',
                    }}>
                        {t.headline}
                    </h2>

                    {/* Subline */}
                    <p className="agegate-sub" style={{
                        fontFamily: editorial,
                        fontSize: '12px',
                        color: '#aaa',
                        marginBottom: '28px',
                        lineHeight: 1.6,
                    }}>
                        {t.sub}
                    </p>

                    {/* Buttons */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <button
                            type="button"
                            className="agegate-btn"
                            onClick={confirm}
                            disabled={!ready}
                            onMouseEnter={() => setHovering('yes')}
                            onMouseLeave={() => setHovering(null)}
                            style={{
                                fontFamily: editorial,
                                background: hovering === 'yes' ? bordeaux : 'transparent',
                                color: hovering === 'yes' ? '#fff' : bordeaux,
                                border: `1px solid ${bordeaux}`,
                                padding: '15px 24px',
                                fontSize: '11px',
                                letterSpacing: '0.2em',
                                textTransform: 'uppercase',
                                cursor: 'pointer',
                                transition: 'all 0.25s ease',
                                width: '100%',
                            }}
                        >
                            {t.yes}
                        </button>

                        <button
                            type="button"
                            className="agegate-btn"
                            onClick={deny}
                            disabled={!ready}
                            onMouseEnter={() => setHovering('no')}
                            onMouseLeave={() => setHovering(null)}
                            style={{
                                fontFamily: editorial,
                                background: 'transparent',
                                color: hovering === 'no' ? '#555' : '#ccc',
                                border: '1px solid #eee',
                                padding: '15px 24px',
                                fontSize: '11px',
                                letterSpacing: '0.2em',
                                textTransform: 'uppercase',
                                cursor: 'pointer',
                                transition: 'all 0.25s ease',
                                width: '100%',
                            }}
                        >
                            {t.no}
                        </button>
                    </div>

                    {/* Legal */}
                    <p className="agegate-legal" style={{
                        fontFamily: editorial,
                        color: '#ccc',
                        fontSize: '10px',
                        lineHeight: 1.9,
                        marginTop: '28px',
                        letterSpacing: '0.03em',
                    }}>
                        {t.legal}
                    </p>
                </div>
            </div>
        </>
    )
}
