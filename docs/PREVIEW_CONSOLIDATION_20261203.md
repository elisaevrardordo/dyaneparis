# Dyane Paris — revue consolidée

État du 4 décembre 2026, heure de Paris. Cette branche est une proposition de revue. Aucune publication GTM, activation analytique, migration ou publication du site de production n’est autorisée par ce document.

## Sources récupérées

Base : version effectivement publiée, `148f8d631a5c4943f8089c3fd6ca7cd78a4f4586` (article World Caviar Awards et photographies originales inclus).

| Travail | Source | Traitement |
|---|---|---|
| Infrastructure analytique | `codex/analytics-consent-20261203`, `445d9db` | Reprise intégrale, puis isolation supplémentaire des destinations de test |
| Presse bilingue | `codex/revue-presse-dyane-20261201`, `aac24a1` ; correctif `70b0f84` | Page reprise ; ressources presse, logos officiels et ÉcoRéseau ajoutés |
| SEO technique | `codex/seo-technique-final-20261202`, `c4ccf46` | Correctifs `853590b`, `241a7b0`, `24a9efc`, `0940ba1`, `b1504a5`, `08a151d`, `c4ccf46` adaptés à la production actuelle |
| Présentation Noël et mobile | `codex/dyane-cro-noel-2026`, `a05a410` | Présentation `983e50a` et correctifs ciblés `a05a410` repris et adaptés |
| Offre commerciale Noël | `56f5300` | Non reprise : elle ajoutait une gratuité de livraison non autorisée |
| Préservation de l’article publié | `0f93468`, `d5a2c96` | Leur objectif est conservé directement par la base de production ; pas de réintroduction d’un ancien instantané |
| Autres versions historiques | performance, boutique Noël, structured data, anciennes refontes et snapshots locaux | Inventoriées ; les variantes antérieures ne remplacent pas le design et le paiement actuellement publiés |

La branche configurée dans Netlify (`bc90fe1`) diverge du snapshot effectivement publié. La revue conserve ce dernier comme référence de contenu et réunit les deux historiques sans remettre en place une ancienne direction artistique. Les correctifs encore utiles de cette branche sont repris : pause des films de campagne hors écran/onglet, suppression de posters vidéo téléchargés en double, blocage des envois Resend en preview, restitution des initiales et finitions dans les confirmations commerciales et consigne de facture pour un cadeau. Ces données restent exclusivement commerciales et ne sont pas ajoutées aux événements analytiques.

Les branches originales et le dossier habituel `/Users/elisaevrard/projects/dyaneparis` restent préservés. Les instantanés SEO/CRO de départ contiennent des modifications locales anciennes : seuls leurs correctifs pertinents ont été portés, pas leurs versions complètes. Les conflits panier/middleware ont été résolus en gardant la TVA manuelle et les protections du paiement actuelles. La présentation des prix en EUR est conservée.

## Vérification SEO

Corrections : 404 réelles pour URL inconnues ; redirections historiques centralisées ; canoniques et pagination du Journal ; exclusions des filtres ; sitemap FR/EN et images rattachées uniquement aux pages qui les montrent ; métadonnées des produits et données structurées fondées sur le catalogue et les stocks vérifiés ; liens vers Noël et les créations de recettes sur mesure. Les URL existantes sont conservées.

| Intention hors marque | Page principale | Rôle |
|---|---|---|
| Cocktail d’auteur / cocktail prêt à servir haut de gamme | Accueil, boutique, fiches No.1 et No.2 | Expliquer le produit et rejoindre la bonne composition et le bon format |
| Cadeau de luxe / cadeau cocktail Noël | `/offrir-un-cocktail-de-luxe`, `/cadeaux-noel-cocktails-luxe` | Distinguer recherche de cadeau générale et projet saisonnier |
| Cadeau d’entreprise personnalisé | `/cadeaux-entreprise-noel`, `/personnalisables` | Projet B2B, faisabilité, quantités et contact, sans promesse de délai inventée |
| Cocktails signature pour hôtels et restaurants / fournisseur cocktails hôtellerie | `/experiences` | Décrire usages hospitality, personnalisation et création de recettes |
| Sculpture en porcelaine / art de la table | `/fabrication`, `/galerie`, fiches œuvres | Montrer matière, fabrication et objet conservé après dégustation |
| Création sur mesure / collaboration artistique / événementiel haut de gamme | `/experiences`, `/oeuvre-sur-commande`, œuvre Teo, Journal | Illustrer les projets par les collaborations réelles |

Cette carte est une priorisation qualitative, pas une estimation de volumes. Les pages officielles Nighthawks (hôtellerie), Argotier et les publications consacrées à Dyane confirment l’existence de ces usages et du vocabulaire. Aucune donnée Keyword Planner ni export détaillé Search Console hors marque n’a été obtenu. Mesurer ensuite les impressions et conversions de chaque groupe ; ne pas promettre un volume ni un classement. Aucune série de pages artificielles par hôtel ou ville n’est créée.

## Vérification Presse

Les références sont des présentations éditoriales et des liens vers les éditeurs, sans longues citations. Gault&Millau, Mixologie, Tableware International, All Spirits & More, Les Chroniques du Luxe, IÉSEG et ÉcoRéseau ont été retrouvés sur les sources des éditeurs ou leurs index. OniriQ est documenté par la vérification précédente. Les deux liens Le Point et leur attribution sont conservés à partir des éléments fournis par Dyane ; l’accès automatisé à l’original est bloqué. La note 18/20 et la mention de meilleur classement ne sont pas publiées dans cette proposition, faute de vérification indépendante de l’original. Elles restent dans les documents de travail précédents.

Les dossiers FR/EN sont les PDF de septembre 2026 déjà utilisés par la Maison, copiés sans modification et datés explicitement. Les trois photographies téléchargeables sont les fichiers originaux de No.1, No.2 et de la peinture de la porcelaine. Contact presse : `press@dyaneparis.com`, retrouvé dans le dossier officiel. Les logos proviennent directement des sites des éditeurs ; leurs URL et empreintes sont dans `public/press/sources-logos.json`. Aucun logo reconstitué ni nouvelle distinction inventée. Les éventuelles autorisations spécifiques des éditeurs restent à respecter.

## Vérification analytique

L’import GTM a été observé dans l’interface : 31 ajouts et 4 variables intégrées désactivées. Le brouillon n’a pas été publié. L’association Search Console du domaine `dyaneparis.com` au flux `14771199546` a été vérifiée dans GA4.

Meta : domaine et sous-domaines autorisés ; enrichissement automatique des pages/produits, événements automatiques et correspondance avancée désactivés ; aucune catégorie de source appliquée affichée au contrôle. Clarity : masquage Strict sélectionné, cookies et détection de bots activés ; Microsoft Ads et Google Ads déconnectés. Ces contrôles ne prouvent pas encore la réception d’événements d’un parcours réel.

Les mesures améliorées GA4 et l’arrêt de Netlify RUM sont déclarés effectués par la propriétaire ; Netlify Web Analytics reste actif. Aucun réglage de compte de production n’a été modifié pendant cette revue.

Les préférences cookie, la navigation Next.js, les événements panier/contact, les UTM et la vérification des achats Stripe sont repris de la branche analytique. En prévisualisation, les identifiants officiels GA4/Meta/Clarity ne peuvent pas servir de destinations de test. Utiliser uniquement `DYANE_ANALYTICS_TEST_GA4_ID`, `DYANE_ANALYTICS_TEST_META_PIXEL_ID`, `DYANE_ANALYTICS_TEST_CLARITY_ID` avec des ressources distinctes. Les événements restent bloqués sans consentement et sans confirmation du modèle GTM.

L’achat nécessite un état payé dans la base commerciale, une session Stripe complète/payée et des montants/lignes revérifiés côté serveur. Un registre unique par commande et finalité prévient le double comptage après rechargement ou entre onglets. Il privilégie l’absence de doublon et peut sous-compter une livraison perdue ou un client ne revenant pas après paiement. Stripe et la base commerciale restent la référence des ventes. Aucune CAPI active.

Les formulaires et initiales ne sont pas transmis aux outils de mesure. Les URL GA4 sont nettoyées ; Meta/Clarity sont bloqués sur les pages sensibles ou paramètres inconnus. Le consentement ne supprime pas les données déjà reçues. IP, identifiants cookies et UUID pseudonymes restent des données personnelles au sens du RGPD : ne pas présenter cette installation comme anonyme ou comme une certification juridique.

## Restrictions alcool et tests réseau restant à valider

L’absence de catégorie restrictive affichée par Meta n’est pas une autorisation générale pour tout événement ou tout ciblage. Avant les campagnes, vérifier à nouveau les diagnostics et restrictions du dataset, les pays/âges autorisés, les règles Meta sur l’alcool et les créations publicitaires au regard de la réglementation française. Aucun contournement de classification, changement de catégorie fictif, commerce social d’alcool ou CAPI n’est ajouté.

Sources officielles : [Meta, confidentialité et conformité](https://business-auth.facebook.com/business/data-privacy/compliance), [Meta, règles sur l’alcool](https://transparency.meta.com/policies/ad-standards/restricted-goods-services/alcohol/), [Microsoft, ConsentV2](https://learn.microsoft.com/en-gb/clarity/setup-and-installation/clarity-consent-api-v2).

Pour les vrais diagnostics : ressources GA4/Meta/Clarity de test séparées ; GTM Preview du brouillon uniquement, sans publication ; vérifier Tag Assistant, DebugView, Test Events et Clarity après accord, refus et retrait, en FR/EN. Aucun événement de recette vers les identifiants officiels. GA4 TEST est disponible : `G-WGHJ08CVV8`, propriété `567145493`, flux `16474829876`. Meta TEST : `1189543233539533` ; Clarity TEST : `znpbb1q1co`, ressources désormais créées par la propriétaire. Aucun nouveau compte créé.

## Paiements et protection de la prévisualisation

Le projet de production utilise la branche de déploiement `codex/netlify-migration-20261112`. Une PR de revue vers cette branche peut générer un Deploy Preview sans fusion. Les prévisualisations de ce projet sont protégées par connexion à l’équipe Netlify. Ne pas modifier ce réglage sans validation.

Le projet séparé `dyaneparis-stripe-sandbox` existe déjà avec des variables Stripe de test, une base distincte et un mot de passe applicatif. Il n’est pas relié à Git. Les secrets sont masqués par le connecteur : ne pas considérer leur présence comme une validation de leur fonctionnement actuel.

La protection Basic préparée dans le code est optionnelle et réservée à `DYANE_DEPLOYMENT_ENV=preview`, avec `DYANE_PREVIEW_PROTECTED=true` et le mot de passe existant `DYANE_SANDBOX_HTTP_PASSWORD` (au moins 16 caractères). Utilisateur : `dyane`. Sans secret correct, refus fermé. L’exception POST `/api/stripe/webhook` conserve la vérification de signature Stripe existante ; aucune autre API n’est exemptée. Une protection Netlify placée en amont peut toujours bloquer ce webhook : vérifier la livraison réelle dans Stripe.

Les réponses de preview ont `noindex, nofollow, noarchive` et les robots de preview interdisent l’indexation. Ne pas saisir de vraies données clients pendant la recette. Les paiements doivent utiliser exclusivement les clés `*_test_*`, le mode sandbox et une base isolée ; ne jamais copier une base clients de production pour cette recette.

## Migration analytique, sauvegarde et retour en arrière

Fichier proposé : `database/analytics/001_purchase_claims.sql`. Il ajoute uniquement `dyane_analytics_purchase_claims`, sans modification ni trigger des tables commerciales. Aucune migration de production n’a été exécutée.

Après validation explicite de la propriétaire, l’opérateur habilité doit :

1. Confirmer l’identité de la base visée et garder `DYANE_ANALYTICS_ENV=disabled`.
2. Créer une sauvegarde chiffrée ou dans un stockage privé protégé, par l’outil du fournisseur et/ou `pg_dump --format=custom --file <chemin-prive> <connexion-fournie-hors-logs>`. Ne jamais placer la sauvegarde dans Git, le site public ou le dossier des livrables partagés. Utiliser un fichier de service PostgreSQL ou `.pgpass` protégé plutôt qu’une URL secrète dans l’historique.
3. Vérifier la sauvegarde avec `pg_restore --list` et tester la restauration dans une base isolée. Conserver l’identifiant du snapshot et son horodatage.
4. Appliquer ce seul SQL avec `psql --set ON_ERROR_STOP=1 --file database/analytics/001_purchase_claims.sql` via la connexion protégée. Ne pas lancer le bootstrap commercial pour installer l’analytique.
5. Vérifier les colonnes, la clé primaire `(order_id,purpose)`, le CHECK et les droits limités. Tester deux demandes simultanées d’une même commande payée dans le bac à sable.

Retour applicatif : remettre le suivi sur `disabled`, reconstruire et republier uniquement après validation ; garder le registre. Il est inutile de restaurer les commandes ou d’effacer cette table pour désactiver le tracking. Une suppression du registre ferait perdre la mémoire de déduplication et pourrait permettre un second comptage lors d’une réactivation. Archiver/exporter la table avant toute suppression séparément approuvée. La sauvegarde complète est une mesure de secours, pas une restauration à exécuter automatiquement sur les commandes courantes.

## Publication future

Revoir visuellement le Deploy Preview, terminer les paiements et diagnostics réels, vérifier le commit exact, puis demander la validation explicite de publication. Les six variables analytiques de production sont déjà configurées selon la propriétaire ; `DYANE_ANALYTICS_ENV` reste `disabled`. N’activer ni GTM ni la collecte par une simple fusion de cette PR.

Après une publication éventuellement approuvée, corriger une régression en annulant le commit concerné et en redéployant ce correctif approuvé. Un déploiement échoué ne remplace pas la version en ligne. Les caches, branches et ressources de test ne constituent pas une sauvegarde commerciale.

## Performances et limites

Compilation Next.js 15.5.28 réussie : 153 pages générées, JavaScript partagé initial d’environ 103 kB selon le rapport Next. Chargement secondaire du hero et de la lightbox différé ; préchargements de fontes réduits ; aucun nouveau SDK ajouté aux dépendances de l’application. Les scripts marketing sont chargés après accord seulement. Ces résultats ne sont pas des Core Web Vitals terrain ni un audit Lighthouse mobile : les mesures finales sur Netlify restent nécessaires.

Les déconnexions répétées du disque DYANE ont interrompu l’installation du CLI et un premier lancement de tests. Une copie locale a ensuite été compilée. Les ressources publiques existantes sont reprises sans modification ; les deux photos absentes du dossier habituel ont été restaurées depuis le commit publié. Les originaux ne sont pas réécrits.


## Recette du 4 décembre — preuves et limites actuelles

Aperçu privé : https://deploy-preview-11--dyaneparis-migration.netlify.app ; PR https://github.com/elisaevrardordo/dyaneparis/pull/11, conservée en brouillon. Protection Netlify équipe, `noindex`. Seul le contexte Deploy Previews est autorisé en TEST. Production inchangée et suivi officiel désactivé.

Le guide `ANALYTICS_SETUP.md`, section « Réceptions réelles vérifiées le 4 décembre », décrit les preuves actuelles : 112 tests réussis, deux paiements fictifs réellement confirmés par Stripe Sandbox dont le parcours Elements intégré, achats reçus dans GA4 Temps réel et Meta Test Events, Clarity collecteur HTTP 204. Rechargement et répétition de webhook local n’ajoutent aucun achat. Trois finalités indépendantes, refus persistant et retrait vérifiés sur l’aperçu privé ; navigation Next.js unique après désactivation des mesures améliorées du flux GA4 TEST.

La version GTM **4** est enregistrée sans publication Live et chargée par le snippet Latest exclusivement en TEST. Aucun réimport n’est requis pour poursuivre la recette. Le conteneur Live demeure vide, version 1. Les identifiants officiels, le compte Stripe réel, les prix et les règles commerciales existantes sont conservés.

Limites ouvertes : base de commandes TEST non raccordée au Deploy Preview, livraison webhook distante protégée par la SSO, Paramètres Meta qui ne termine pas son chargement. Clarity a ensuite traité sa première session : trois chargements de fiche produit, textes/liens/champs masqués, aucune page sensible dans cette session. Le contrôle doit être élargi à d’autres parcours. Le paiement positif complet utilise donc une base fictive locale et un relais signé local de session réellement relue chez Stripe. Ceci ne valide pas une livraison webhook distante. DebugView et les wallets ne sont pas déclarés validés.

116 pages FR/EN et 137 cibles internes sont contrôlées en HTTP local. Les métadonnées diffusées en fin de réponse Next sont prises en compte. Le débogage Tag Assistant local a utilisé un en-tête COOP adapté uniquement dans le serveur jetable ; la protection du site publié reste intacte. Aucune vraie donnée de formulaire ou bancaire n’est envoyée aux outils analytiques.

Le dossier Finder des livrables est `outputs/DYANE_PREVIEW_CONSOLIDEE` dans l’espace de travail Codex. Il contient le bilan HTML, les preuves JSON, la liste des fichiers modifiés, le patch et l’archive des sources modifiées ; aucun secret, fichier d’environnement privé ni base clients.

## Ajustements visuels demandés le 4 décembre

Le consentement utilise désormais une fenêtre centrée puis un centre de préférences avec logo Dyane, trois interrupteurs facultatifs, détails par finalité et actions fixes. Contrôles réels sur ordinateur : refus par défaut, choix audience seule conservé après rechargement, fermeture sans enregistrer, retrait, acceptation complète, Échap et retour du focus, accès à la notice. 19 tests ciblés consentement/isolation réussis. Le panneau de préférences a aussi été vérifié visuellement à 390 × 844 px sur le Deploy Preview, en FR et EN : actions de refus/confirmation accessibles, aucun débordement horizontal.

L’avertissement de vente d’alcool aux mineurs de la page d’accueil est déplacé après les liens du pied de page, avant le logo horizontal. Version de revue demandée : suppression du cadre et réduction des espacements, sans suppression du texte ni modification du composant de paiement. Contrôle DOM réel : un seul bandeau dans le footer, avant le logo ; hauteur 60 px sur ordinateur et environ 91 px à une largeur CSS de 391 px, sans débordement horizontal. Capture desktop conservée. La capture mobile blanche du navigateur n’est pas utilisée comme preuve visuelle.

**Réserve avant publication :** la présentation sans cadre répond à la demande de maquette mais ne doit pas être présentée comme conforme au modèle réglementaire. L’annexe 6 de l’arrêté du 17 octobre 2016 prévoit notamment un filet noir d’au moins 3 pt, un fond blanc et une hauteur minimale de 60 pixels. Une validation de cette variante est nécessaire avant une éventuelle publication de production. Source : https://www.legifrance.gouv.fr/loda/id/JORFTEXT000033284051/ . Aucune publication en production n’est réalisée.
