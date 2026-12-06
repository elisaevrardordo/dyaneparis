import Link from 'next/link'
import EditorialImage from '@/components/editorial/EditorialImage'
import { cartProducts } from '@/components/cart/catalog'
import { cartFontVariables } from '@/components/cart/fonts'
import { formatPrice } from '@/lib/formatPrice'
import { shippingDescription, shippingDeliveryDescription } from '@/lib/shipping'
import SeasonalNotice from '@/components/seasonal/SeasonalNotice'
import { localizedPath } from '@/i18n/paths'
import { preorderTerms } from '@/lib/orders/fulfillment'
import s from './ChristmasLanding.module.css'

export default function ChristmasLanding({ locale }: { locale: 'fr' | 'en' }) {
  const en = locale === 'en'
  const t = (fr: string, english: string) => en ? english : fr
  const path = (href: string) => localizedPath(locale, href)
  const price = formatPrice(cartProducts[1].amount, locale)
  const creations = cartProducts.filter(product => product.sku === 'dyane-sculpture-150cl' || product.sku === 'dyane-no2-150cl')
  return <main className={`${s.page} ${cartFontVariables}`} aria-labelledby="christmas-title">
    <section className={s.hero}>
      <div className={s.heroImage}><EditorialImage src="/images/officielles/collections/dyane-no1-pornstar-martini-portrait-officiel.png" alt={t('Dyane No.1, sculpture en porcelaine au drapé rouge', 'Dyane No.1, porcelain sculpture with a red drape')} fill priority sizes="(max-width: 700px) 100vw, 50vw" /></div>
      <div className={s.heroCopy}>
        <p className={s.eyebrow}>DYANE PARIS · {t('NOËL 2026', 'CHRISTMAS 2026')}</p>
        <h1 id="christmas-title">{t('Un cocktail d’auteur. Une sculpture à offrir.', 'A signature cocktail. A sculpture to give.')}</h1>
        <p>{t('Maison d’Art Liquide : un cocktail prêt à servir dans une sculpture en porcelaine peinte à la main.', 'Maison of Liquid Art: a ready-to-serve cocktail in a hand-painted porcelain sculpture.')}</p>
        <p>{t('No.1 · Pornstar Martini / No.2 · Basil Smash', 'No.1 · Pornstar Martini / No.2 · Basil Smash')}</p>
        <p className={s.price}>{en ? '1.5 L' : '1,5 L'} · {price}</p>
        <p className={s.offer}>{shippingDeliveryDescription(locale, false)} {shippingDescription(locale, 'FR')}</p>
        <a href="#noel-creations" className={s.primary}>{t('Choisir ma création', 'Choose my creation')}</a>
        <SeasonalNotice locale={locale} />
      </div>
    </section>

    <section id="noel-creations" className={s.section} aria-labelledby="creations-title">
      <p className={s.eyebrow}>{t('LES COMPOSITIONS', 'THE COMPOSITIONS')}</p>
      <h2 id="creations-title">{t('Choisir votre sculpture de 1,5 L', 'Choose your 1.5 L sculpture')}</h2>
      <div className={s.creations}>{creations.map(product => {
        const no2 = product.sku === 'dyane-no2-150cl'
        return <article key={product.sku} className={s.creation}>
          <Link href={path(product.href)} className={s.productImage} aria-label={`${t('Voir', 'View')} ${product.name} · 1,5 L`}><EditorialImage src={no2 ? '/images/officielles/collections/dyane-no2-basil-smash-portrait-officiel.png' : '/images/officielles/collections/dyane-no1-pornstar-martini-portrait-officiel.png'} alt={t(`${product.name}, sculpture au drapé ${no2 ? 'vert' : 'rouge'}`, `${product.name}, sculpture with a ${no2 ? 'green' : 'red'} drape`)} fill sizes="(max-width: 700px) 100vw, 42vw" /></Link>
          <h3>{product.name}</h3>
          <p>{no2 ? 'Basil Smash' : t('Inspiré du Pornstar Martini · 24 % vol.', 'Inspired by the Pornstar Martini · 24% vol.')}</p>
          <p className={s.productPrice}>{en ? '1.5 L' : '1,5 L'} · {price}</p>
          <p>{no2 ? t('Gin, basilic et yuzu, liqueur de sureau sauvage, sour maison.', 'Gin, basil and yuzu, wild elderflower liqueur, house-made sour.') : t('Vodka artisanale française, vanille, fruit de la passion, framboise et citron.', 'French craft vodka, vanilla, passion fruit, raspberry and lemon.')}</p>
          <p className={s.note}>{shippingDeliveryDescription(locale, false)} {t('Disponibilité vérifiée sur la fiche produit.', 'Availability checked on the product page.')}</p>
          <Link href={path(product.href)} className={s.primary}>{t(`Choisir ${product.name}`, `Choose ${product.name}`)}</Link>
        </article>
      })}</div>
    </section>

    <section className={`${s.section} ${s.craft}`} aria-labelledby="craft-title">
      <div><p className={s.eyebrow}>{t('LE GESTE ET LA MATIÈRE', 'GESTURE AND MATERIAL')}</p><h2 id="craft-title">{t('La porcelaine peinte à la main', 'Hand-painted porcelain')}</h2><p>{t('Le cocktail est élaboré et embouteillé en France. Après dégustation, la sculpture se conserve comme objet décoratif.', 'The cocktail is crafted and bottled in France. After tasting, the sculpture can be kept as a decorative object.')}</p><Link href={path('/fabrication')}>{t('Découvrir la fabrication', 'Discover the making')}</Link></div>
      <div className={s.craftImage}><EditorialImage src="/images/officielles/fabrication/dyane-paris-peinture-main-drape-porcelaine.png" alt={t('Peinture à la main du drapé en porcelaine', 'Hand-painting the porcelain drape')} fill sizes="(max-width: 700px) 100vw, 42vw" /></div>
    </section>

    <section className={s.section} aria-labelledby="practical-title">
      <h2 id="practical-title">{t('Votre commande, en quelques mots', 'Your order, at a glance')}</h2>
      <div className={s.practical}>
        <div><h3>{t('Personnalisation offerte', 'Personalisation included')}</h3><p>{t('Jusqu’à trois initiales. Sélectionnez « Personnaliser » sur la fiche de votre création ; les finitions proposées y sont présentées.', 'Up to three initials. Choose “Personalise” on your creation’s page to see the available finishes.')}</p></div>
        <div><h3>{t('Livraison en France et à Monaco', 'Delivery in France and Monaco')}</h3><p>{`${shippingDescription(locale, 'FR')} ${shippingDescription(locale, 'MC')}`}</p></div>
        <div><h3>{t('Votre message cadeau offert', 'Your complimentary gift message')}</h3><p>{t('Ajoutez un message personnel dans le panier, si vous le souhaitez. La personnalisation et le message cadeau restent facultatifs.', 'Add a personal message in your bag if you wish. Initials personalisation and the gift message are optional.')}</p></div>
        <div><h3>{t('Un paiement sans création de compte', 'Checkout without creating an account')}</h3><p>{t('Choisissez votre création, ajoutez vos initiales si vous le souhaitez, puis rejoignez le panier. Les moyens de paiement compatibles sont présentés par Stripe au paiement.', 'Choose your creation, add initials if desired, then continue to your bag. Compatible payment methods are presented by Stripe at checkout.')}</p></div>
      </div>
      <p>{t('Pour une remise avant Noël, faites confirmer la date possible par la Conciergerie avant de commander.', 'For delivery before Christmas, confirm the possible delivery date with the Concierge before ordering.')}</p>
      <a href="mailto:conciergerie@dyaneparis.com">conciergerie@dyaneparis.com</a>
    </section>

    <section className={`${s.section} ${s.press}`} aria-labelledby="press-title"><h2 id="press-title">{t('La Maison dans les médias', 'The Maison in the media')}</h2><p><a href="https://www.ieseg.fr/news/dyane-paris/">IÉSEG · {t('Portrait de la Maison et de sa fondatrice', 'A portrait of the Maison and its founder')}</a></p><Link href={path('/presse')}>{t('Consulter les références et les articles', 'Explore the references and articles')}</Link></section>

    <section className={s.section} aria-labelledby="preorders-title"><h2 id="preorders-title">{t('Les formats 25 cl · pour janvier', '25 cl sizes · for January')}</h2><p>55 EUR · {preorderTerms(locale, false)}</p><p>{t('Ces formats ne sont pas proposés comme cadeaux livrables avant Noël.', 'These sizes are not offered for delivery before Christmas.')}</p><div className={s.preorders}>{cartProducts.filter(product => product.format === '25 cl').map(product => <Link key={product.sku} href={path(product.href)}>{product.name} · 25 cl</Link>)}</div></section>

    <footer className={s.legal}><nav aria-label={t('Informations de commande', 'Order information')}><Link href={path('/cgv')}>{t('Livraison et retours', 'Delivery and returns')}</Link><Link href={path('/mentions-legales')}>{t('Mentions légales', 'Legal notice')}</Link><Link href={path('/contact')}>{t('La Conciergerie', 'The Concierge')}</Link></nav><p>{t('Vente réservée aux personnes majeures. L’abus d’alcool est dangereux pour la santé. À consommer avec modération.', 'For adults of legal drinking age only. Alcohol abuse is harmful to your health. Drink responsibly.')}</p></footer>
    <div className={s.mobileOrder} data-mobile-purchase><span>{en ? '1.5 L' : '1,5 L'} · {price}</span><a href="#noel-creations" className={s.primary}>{t('Choisir', 'Choose')}</a></div>
  </main>
}
