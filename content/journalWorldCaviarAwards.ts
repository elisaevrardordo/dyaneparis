import type { JournalArticle, JournalImage, LocalizedText } from './journal'

const t = (fr: string, en: string): LocalizedText => ({ fr, en })

const dinner: JournalImage = {
    kind: 'image',
    src: '/journal/dyane-paris-world-caviar-awards-2026-diner.webp',
    alt: t('Les invités du dîner de gala des World Caviar Awards réunis à table à l’Alcazar', 'Guests seated together at the World Caviar Awards gala dinner at the Alcazar'),
    ratio: 'landscapePhoto',
    fit: 'contain',
}

const sculpture: JournalImage = {
    kind: 'image',
    src: '/journal/dyane-paris-world-caviar-awards-2026-sculpture.webp',
    alt: t('Sculpture Dyane Paris au drapé rouge sur une table du gala, entre les bougies et les fleurs', 'A red-draped Dyane Paris sculpture among candles and flowers on a gala table'),
    ratio: 'landscapePhoto',
    fit: 'contain',
}

export const worldCaviarAwardsJournalImages = [dinner, sculpture] as const

export const worldCaviarAwardsArticle: JournalArticle = {
    slug: 'world-caviar-awards-2026',
    title: t('Dyane Paris aux World Caviar Awards', 'Dyane Paris at the World Caviar Awards'),
    subtitle: t(
        'Une réception parisienne où l’Art Liquide rencontre la haute gastronomie.',
        'A Parisian reception where Liquid Art meets haute cuisine.',
    ),
    excerpt: t(
        'À l’Alcazar, Dyane Paris accompagne les World Caviar Awards avec L’Écume, créée avec Michel Roth, et des sculptures parées d’or offertes aux membres du jury.',
        'At the Alcazar, Dyane Paris joined the World Caviar Awards with L’Écume, created with Michel Roth, and gold-adorned sculptures presented to the jury members.',
    ),
    category: t('Rencontres', 'Encounters'),
    location: t('Alcazar, Paris', 'Alcazar, Paris'),
    status: 'published',
    datePublished: '2026-11-30',
    cover: dinner,
    indexLayout: 'landscape-portrait',
    indexSecondary: sculpture,
    heroStyle: 'landscape-portrait',
    heroSecondary: sculpture,
    chapters: [],
    blocks: [
        {
            kind: 'text',
            paragraphs: [
                t(
                    'Le 12 novembre 2026, dans le cadre feutré de l’Alcazar, au cœur de Saint-Germain-des-Prés, Dyane Paris a pris part à la troisième édition des World Caviar Awards. Cette réception d’exception a réuni plus de 200 invités internationaux, parmi lesquels de grands chefs étoilés, des personnalités du monde de l’art, des producteurs de caviar et des figures de la gastronomie.',
                    'On 12 November 2026, in the intimate setting of the Alcazar in the heart of Saint-Germain-des-Prés, Dyane Paris took part in the third edition of the World Caviar Awards. The reception welcomed more than 200 international guests, including acclaimed Michelin-starred chefs, figures from the art world, caviar producers and leading names in gastronomy.',
                ),
                t(
                    'Présidés par Yannick Alléno et Michel Roth, Meilleur Ouvrier de France et Bocuse d’Or, les deux jurys comptaient notamment Son Altesse Royale la Princesse Yasmine Murat, l’artiste contemporain Richard Orlinski, Romain Besseron, chef exécutif de l’Hôtel de Matignon, Christian Garcia, chef du Palais princier de Monaco, ainsi qu’Yves Camdeborde et Luana Belmondo.',
                    'The two juries were chaired by Yannick Alléno and Michel Roth, a Meilleur Ouvrier de France and Bocuse d’Or winner. Members included Her Royal Highness Princess Yasmine Murat, contemporary artist Richard Orlinski, Romain Besseron, executive chef at the Hôtel de Matignon, Christian Garcia, chef at the Prince’s Palace of Monaco, as well as Yves Camdeborde and Luana Belmondo.',
                ),
            ],
        },
        {
            kind: 'text',
            boldPhrase: t('L’Écume', 'L’Écume'),
            paragraphs: [
                t(
                    'À l’occasion de cette soirée, ponctuée d’un dîner de gala à quatorze mains, la Maison a dévoilé L’Écume, une création originale imaginée aux côtés du Chef Michel Roth pour accompagner son entrée. Entre la finesse du saké, la fraîcheur du concombre et l’acidité délicate du verjus, cette composition a été pensée pour dialoguer avec les nuances iodées du caviar.',
                    'During the evening, which included a gala dinner prepared by seven chefs, the House unveiled L’Écume, an original creation developed with chef Michel Roth to accompany his starter. The delicacy of sake, the freshness of cucumber and the gentle acidity of verjuice were chosen to complement the briny nuances of the caviar.',
                ),
            ],
        },
        {
            kind: 'text',
            paragraphs: [
                t(
                    'La réception fut également marquée par la remise aux membres du jury de sculptures Dyane Paris parées d’or, spécialement réalisées pour cette édition. Inspirées de Diane chasseresse et peintes à la main, ces pièces ont été offertes comme des objets de collection, souvenirs d’une soirée consacrée à l’excellence.',
                    'The reception also saw the jury members presented with gold-adorned Dyane Paris sculptures made especially for this edition. Inspired by Diana the Huntress and painted by hand, the pieces were offered as collectors’ objects and keepsakes of an evening devoted to excellence.',
                ),
                t(
                    'Une rencontre singulière entre les arts de la table, la création artistique et la haute gastronomie, incarnant la vision de Dyane Paris : faire de la dégustation un art à part entière.',
                    'A singular encounter between the art of the table, artistic creation and haute cuisine, embodying the Dyane Paris vision of tasting as an art in its own right.',
                ),
            ],
        },
    ],
}
