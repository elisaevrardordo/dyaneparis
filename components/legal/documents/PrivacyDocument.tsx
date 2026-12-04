import styles from '../Legal.module.css'

const sections = [
    {
        num: '1.',
        titre: 'Identité du responsable du traitement',
        contenu: `La société Dyane Paris, dont le siège social est situé 14 Rue du Dobropol, 75017 Paris, France, agit en qualité de responsable du traitement au sens du Règlement (UE) 2016/679 (RGPD).\n\nContact : contact@dyaneparis.com`,
    },
    {
        num: '2.',
        titre: 'Champ d\'application',
        contenu: `La présente Politique décrit la manière dont Dyane Paris collecte, utilise, conserve et protège les données personnelles des clients particuliers (B2C) effectuant une commande via le site de la marque.\n\nElle s'applique lorsque vous :\n- Passez une commande\n- Créez un compte client\n- Naviguez sur le site\n- Vous inscrivez à la newsletter\n- Contactez notre service client`,
    },
    {
        num: '3.',
        titre: 'Données personnelles collectées',
        contenu: `Nous pouvons collecter les catégories suivantes :\n\nA. Données d'identification\n- Nom et prénom\n- Adresse postale (facturation / livraison)\n- Adresse e-mail\n- Numéro de téléphone\n\nB. Données liées aux commandes\n- Produits commandés\n- Historique d'achat\n- Montant des transactions\n- Détails de livraison\n- Correspondances avec le service client\n\nC. Données de paiement\nLes paiements sont traités de manière sécurisée via les prestataires agréés. Dyane Paris ne conserve jamais les numéros complets de carte bancaire.\n\nD. Données de navigation\n- Adresse IP\n- Type d'appareil\n- Navigateur\n- Cookies\n- Données d'usage et comportement d'achat`,
    },
    {
        num: '4.',
        titre: 'Mesure d’audience, publicité et analyse de navigation',
        contenu: `Ces traitements facultatifs reposent sur votre consentement, distinct de la demande de contact ou d’un achat. Google Analytics 4 mesure l’audience et les interactions commerciales ; Meta Pixel mesure les campagnes et conversions autorisées ; Microsoft Clarity analyse la navigation avec des enregistrements masqués. Vous choisissez ces finalités séparément et pouvez retirer votre accord grâce au bouton Cookies. Aucun suivi facultatif ne conditionne l’accès aux achats.\n\nLes événements incluent des références produit, quantités, montants, devise EUR, source de campagne et une référence de transaction pseudonyme. Ils n’incluent ni nom, ni e-mail, ni téléphone, ni message, ni initiales personnalisées, ni donnée bancaire, ni secret Stripe. Ces données et identifiants techniques restent susceptibles de constituer des données personnelles au sens du RGPD. Le rapprochement avancé Meta, Google Signals et l’API de conversions serveur ne sont pas activés.\n\nLe choix est conservé pendant 180 jours ; l’attribution de campagne, après accord, reste dans la session pendant 30 jours maximum. Le retrait arrête les futures collectes ; les demandes relatives aux données déjà transmises peuvent être adressées à contact@dyaneparis.com. Les durées propres aux prestataires et les réglages de conservation figurent dans la politique cookies.`,
    },
    {
        num: '5.',
        titre: 'Destinataires, transferts et droits',
        contenu: `Netlify héberge le site et Stripe assure les paiements. Google, Meta et Microsoft reçoivent uniquement les données des finalités facultatives acceptées et configurées. Selon leurs services, ces sociétés agissent comme sous-traitants ou responsables de traitement distincts ; elles ne sont pas toutes des sous-traitants de Dyane Paris. Des traitements peuvent avoir lieu hors de l’Espace économique européen. Les conditions propres à chaque prestataire décrivent ses traitements et les garanties applicables aux transferts internationaux.\n\nVous pouvez demander l’accès, la rectification, l’effacement, la limitation ou la portabilité des données dans les conditions légales, retirer votre consentement et introduire une réclamation auprès de la CNIL. Contact : contact@dyaneparis.com. Pour les données liées aux commandes et obligations comptables, les durées et bases légales applicables restent celles du traitement commercial.`,
    },
]

export default function PrivacyDocument({ locale = 'fr' }: { locale?: string }) {
    const en = locale === 'en'
    const content = en ? [
        { num: '1.', titre: 'Controller and contact', contenu: 'Dyane Paris, 14 rue du Dobropol, 75017 Paris, France, is the controller for the processing it determines. Contact: contact@dyaneparis.com.' },
        { num: '2.', titre: 'Orders and enquiries', contenu: 'We process identification and contact details, order details, delivery information and correspondence to provide the requested service, handle enquiries and comply with applicable legal obligations. Stripe processes payment details securely; Dyane Paris does not store full card numbers. Optional analytics or advertising permission is separate from ordering or contacting us.' },
        { num: '3.', titre: 'Optional audience, advertising and navigation measurement', contenu: 'With separate, optional permission, Google Analytics 4 measures traffic and commerce interactions; Meta Pixel measures permitted advertising conversions; Microsoft Clarity provides heatmaps and strictly masked session recordings. Essential shopping and payment features work if you refuse. The Cookie settings button lets you change or withdraw permission at any time. Consent and refusal are saved for 180 days. Campaign attribution is kept in the browser session for no more than 30 days after permission. Detailed Analytics retention is two months. See the cookie policy for provider-specific information.' },
        { num: '4.', titre: 'Data minimisation and recipients', contenu: 'Measurement events contain product references, quantities, values, EUR currency, campaign source and a pseudonymous transaction reference. They do not contain names, email addresses, telephone numbers, form messages, personalised initials, bank details or Stripe secrets. Technical identifiers and pseudonymous data may still be personal data under the GDPR. Netlify hosts the site and Stripe handles payments. Google, Meta and Microsoft receive optional measurement data only for accepted and configured purposes. Their roles depend on the service; some processing may take place outside the European Economic Area. Their terms describe applicable international-transfer safeguards. Advanced matching, Google Signals and server Conversions API are not enabled.' },
        { num: '5.', titre: 'Your rights', contenu: 'Subject to applicable law, you may request access, rectification, erasure, restriction or portability, withdraw optional consent and lodge a complaint with the CNIL. Withdrawal stops future optional collection and does not erase previously received data automatically. Contact contact@dyaneparis.com for assistance. Commercial and accounting records remain subject to the legal bases and retention obligations applicable to those records.' },
    ] : sections
    return (
        <article className={styles.document}>
            <div>

                <div className={styles.documentTitle}>
                    <h1>{en ? 'Privacy policy' : 'Politique de confidentialité'}</h1>
                    <p>{en ? 'Updated: 3 December 2026' : 'Dernière mise à jour : 3 décembre 2026'}</p>
                </div>

                <div className={styles.intro}>
                    {content.map((section) => (
                        <section key={section.num} className={styles.section}>
                            <div className={styles.sectionHeading}>
                                <span className={styles.number}>{section.num}</span>
                                <h2>{section.titre}</h2>
                            </div>
                            {section.contenu.split('\n\n').map((para, i) => (
                                <p key={i}>
                                    {para.split('\n').map((line, j) => (
                                        <span key={j}>{line}{j < para.split('\n').length - 1 && <br />}</span>
                                    ))}
                                </p>
                            ))}
                        </section>
                    ))}
                </div>

            </div>
        </article>
    )
}
