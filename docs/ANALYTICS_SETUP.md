> État du 4 décembre 2026 : trois destinations TEST intégrées et réceptions réelles vérifiées. Version GTM 4 enregistrée dans Latest, sans publication Live. Consulter les résultats et limites ci-dessous ; aucune activation de production autorisée.

# Dyane Paris — Suivi analytique et marketing

Préparation du 3 décembre 2026, complétée le 4 décembre. Aucun changement de site, de conteneur Live ni de base de production effectué.

## Recette TEST du 4 décembre 2026

Les variables `DYANE_ANALYTICS_TEST_GA4_ID=G-WGHJ08CVV8`, `DYANE_ANALYTICS_TEST_META_PIXEL_ID=1189543233539533` et `DYANE_ANALYTICS_TEST_CLARITY_ID=znpbb1q1co` ont été enregistrées dans Netlify par l'interface, uniquement dans le contexte Deploy Previews. `DYANE_ANALYTICS_ENV=test` dans ce contexte ; production, branches et développement restent désactivés. Les identifiants officiels sont inchangés.

Le brouillon importé dans GTM a été corrigé pour initialiser la balise Google avant les événements. La version initiale **2**, « DYANE TEST — recette consentement et e-commerce 2026-12-04 », est enregistrée **sans publication Live**. Le conteneur Live reste la version 1 vide.

Le snippet de l'environnement GTM existant **Latest** peut être activé exclusivement en TEST par `DYANE_ANALYTICS_TEST_GTM_AUTH` et `DYANE_ANALYTICS_TEST_GTM_PREVIEW`, saisis dans les variables du Deploy Preview. Le code ignore ces paramètres en production, refuse `env-1` et refuse le mode TEST avec `CONTEXT=production`. Le code d'autorisation du snippet est destiné au navigateur ; ce n'est pas une clé d'API serveur. Ne jamais copier un secret Stripe dans ces champs. Latest suit la dernière version enregistrée : vérifier toute nouvelle version avant de l'utiliser pour la recette.

Le bootstrap Meta et son démarrage consenti ont ensuite été corrigés dans les versions **3 et 4**, toujours sans publication Live. Les valeurs booléennes de confidentialité sont aussi mises en file avant le chargement GTM pour neutraliser les configurations Google implicites. Les diagnostics réseau TEST écrivent uniquement dans la console du navigateur une liste de champs autorisés ; aucun payload, identifiant visiteur, URL complète ou référent n’est copié.

Les résultats de réception réelle et les limites encore ouvertes sont consignés dans le rapport de recette ; l'enregistrement de variables ou d'une version GTM ne constitue pas une preuve de réception par un prestataire.
Base : commit de production `148f8d631a5c4943f8089c3fd6ca7cd78a4f4586`, récupéré dans une branche isolée `codex/analytics-consent-20261203`. Le dossier de travail habituel, qui comporte d’autres modifications, n’a pas été modifié.

## Identifiants reçus

| Service | Identifiant |
|---|---|
| GTM Web | GTM-5C9N4K6J |
| GA4 mesure | G-PWMTG11R5L |
| GA4 flux | 14771199546 — référence d’administration, pas un ID de balise |
| Meta Pixel/dataset | 1029199399507354 |
| Clarity | zngtwckw59 |

Aucun identifiant supplémentaire n’est requis pour cette version navigateur. Ne communiquer ni clé Stripe, ni mot de passe, ni jeton Meta. Une éventuelle Conversions API exigerait un projet distinct : autorisations, consentement, jeton serveur secret et mécanisme de livraison avec reprise. Elle n’est pas activée.

## Audit initial

Le code de la version de production ne contenait aucun GTM, gtag/GA4, Meta Pixel ou Clarity. Le composant Vercel Analytics était conditionné à `VERCEL === '1'`. Son rendu est retiré ; la dépendance installée reste inutilisée pour éviter une modification de dépendances sans rapport. Une page cookies décrivait un bandeau absent du code et affirmait à tort que la navigation valait acceptation. Les mentions d’hébergeur et le contenu générique étaient obsolètes.

L’examen du HTML public a aussi révélé `/.netlify/scripts/rum` et `/.netlify/scripts/hud?variant=public`, injectés par Netlify. Ces scripts sont hors du contrôle de GTM. Avant activation, désactiver le **Real User Monitoring** dans Netlify > Analytics & metrics > Real User Monitoring pour respecter le choix demandé de blocage strict des mesures non essentielles. La mesure d’audience Netlify côté serveur est distincte ; elle n’est ni remplacée ni désactivée par ces changements. Le HUD n’est pas une seconde installation GA4/Pixel/Clarity ; vérifier son utilité dans les réglages Netlify. Ne pas considérer automatiquement un outil sans cookies comme exempté de toutes les exigences de la CNIL.

## Comportement du code

- GTM chargé une seule fois, en asynchrone, uniquement après confirmation de majorité et accord à au moins une finalité facultative. Pas d’iframe noscript avant consentement. Sans JavaScript, aucune balise de cette installation n’est chargée.
- Refus par défaut ; mêmes boutons et même présentation pour accepter/refuser. Choix séparés audience, publicité, Clarity. Aucun effet sur les fonctions essentielles du panier et du paiement.
- Acceptation et refus conservés pendant 180 jours, avec version et dates. Stockage indisponible : choix en mémoire pour la page, refus par défaut au prochain chargement. Synchronisation des changements entre onglets. Ce registre local n’est pas un journal central indépendant de preuve de consentement.
- Le modèle GTM applique `setDefaultConsentState` puis `updateConsentState` avant de confirmer l’état au site. Sans ce modèle, les événements métiers restent bloqués. Mode Basic : aucune balise Google de cette installation avant accord.
- L’autorisation Clarity n’autorise pas GA4 : même si `analytics_storage` est nécessaire à Clarity, les déclencheurs GA4 exigent aussi `destinations.analytics=true`.
- Retrait : arrêt immédiat des nouvelles émissions du site, signaux de révocation aux bibliothèques déjà chargées, effacement des cookies facultatifs accessibles au domaine, puis rechargement pour décharger les scripts. Les données déjà reçues ne sont pas effacées automatiquement.
- Le bouton **Cookies** reste accessible ; l’option « Exclure ce navigateur de la mesure (équipe Dyane) » mémorise une exclusion locale sans enregistrer l’IP.
- Les hôtes de production sont limités à dyaneparis.com et www.dyaneparis.com. Prévisualisations et développement restent désactivés par défaut. Les robots connus et navigateurs automatisés sont filtrés au mieux ; aucun système ne garantit 100 % de trafic humain.
- Métadonnées SEO, sitemap, robots, prix, taxes, stocks, livraison, panier et logique des paiements existants ne sont pas réécrits.

## Événements et montants

| Déclencheur réel | dataLayer / GA4 | Meta |
|---|---|---|
| Page initiale consentie / navigation Next.js | page_view | PageView |
| Produit consulté (page courante au moment de l’accord) | view_item | ViewContent |
| Ajout validé par le contrôle de disponibilité / hausse de quantité | add_to_cart | AddToCart |
| Retrait / baisse de quantité | remove_from_cart | — |
| Session de paiement ouverte avec réponse serveur valide | begin_checkout | InitiateCheckout |
| Paiement confirmé par le webhook puis revérifié côté serveur | purchase | Purchase |
| Réponse de succès d’un formulaire contact / Conciergerie | generate_lead | Lead |

Les items comprennent SKU, nom, catégorie, marque, format, quantité et prix. Devise EUR. Aucun nom de client, initiales personnalisées, texte de formulaire, e-mail, téléphone ou secret Stripe n’entre dans les événements. Les adresses de pages GA4 sont nettoyées de leur requête et fragment ; le référent est réduit à son origine. Meta et Clarity inspectent aussi l’URL eux-mêmes : leur chargement est interdit si l’URL ou le référent portent des paramètres inconnus ou sensibles. Seuls des UTM au format de slug, fbclid, et les paramètres de retour de commande strictement contrôlés sont tolérés. Ne jamais placer de données clients dans les UTM.

**Achat** : le navigateur ne peut imposer ni montant ni produit. `/api/stripe/analytics-purchase` exige l’origine du site et le cookie HMAC existant d’accès à la commande. Il lit uniquement les commandes `paid` de l’intégration commerciale, revérifie le compte, la session, le mode live/test, l’état `complete/paid`, la devise, les références et les lignes Stripe. Aucun achat n’est déduit d’un simple paramètre `result=returned`.

GA4 : `value` = articles nets de TVA et livraison ; `tax` = TVA totale ; `shipping` = livraison hors taxe. Meta : `value` = `paid_total`, soit le montant TTC effectivement payé, livraison comprise. Tenir compte de cette différence dans les comparaisons de revenus.

Une table indépendante `dyane_analytics_purchase_claims`, clé unique `(order_id,purpose)`, délivre au plus un événement par commande et destination, y compris si plusieurs onglets demandent le signal. Un consentement Meta donné plus tard ne rejoue pas l’événement GA4. `transaction_id` reste l’UUID de commande pseudonyme ; `event_id=purchase_<UUID>` prépare une déduplication compatible avec une future CAPI.

**Limite de livraison** : le registre privilégie l’absence de doublons. Une fermeture, une réponse réseau perdue après réservation du signal, un bloqueur, un GTM non publié ou l’absence de retour du client peuvent faire manquer une conversion. Il ne garantit pas une livraison exactement une fois aux prestataires. Stripe et la base commerciale restent la référence de toutes les ventes. Aucun suivi des visiteurs refusant le consentement, remboursement automatique ou rapprochement rétroactif n’est ajouté. Pour une couverture serveur avec reprise, concevoir séparément une outbox de livraison et la CAPI/Measurement Protocol avec accord préalable.

## Variables Netlify — configuration manuelle restante

Le connecteur Netlify a refusé les écritures avec **HTTP 403**. Les variables TEST ont ensuite été saisies par l’interface, uniquement dans Deploy Previews. Les valeurs officielles et le mode de production désactivé sont préservés. Le fichier `config/analytics/netlify.production.env` reste un modèle de configuration pour une activation ultérieure approuvée.

Dans le projet **dyaneparis-migration** > Project configuration > Environment variables, créer uniquement pour le contexte **Production**, avec les scopes **Builds et Functions** :

```dotenv
DYANE_ANALYTICS_ENV=disabled
DYANE_ANALYTICS_DEPLOYMENT=production
NEXT_PUBLIC_GTM_ID=GTM-5C9N4K6J
NEXT_PUBLIC_GA4_ID=G-PWMTG11R5L
NEXT_PUBLIC_META_PIXEL_ID=1029199399507354
NEXT_PUBLIC_CLARITY_ID=zngtwckw59
```

Laisser `DYANE_ANALYTICS_ENV=disabled` jusqu’à validation de l’ensemble. Le passer à `production` seulement avec l’autorisation d’activation et de déploiement. Ce marqueur explicite fonctionne aussi dans les Functions, où les variables automatiques de build comme CONTEXT ne sont pas garanties. Ces identifiants sont publics ; ne jamais y mettre un secret. La clé Stripe et la base sont celles déjà utilisées côté serveur, sans nouvelle exposition.

Pour Branch deploy et Dev : laisser le mode désactivé. Le Deploy Preview 11 est explicitement autorisé en TEST ; ne pas y reprendre les identifiants officiels. Une recette isolée peut utiliser `DYANE_ANALYTICS_ENV=test`, `DYANE_ANALYTICS_DEPLOYMENT=local` et `DYANE_ANALYTICS_TEST_HOSTS=localhost,127.0.0.1,<hôte-preview-exact>` avec des ressources de test existantes. Aucun compte n’est créé par cette préparation. Les faux IDs des tests automatiques ne sont pas des comptes configurés.

Préparer, puis appliquer uniquement après validation et sauvegarde, `database/analytics/001_purchase_claims.sql` sur la base de commandes utilisée par le site. Cette migration crée une table indépendante et ne touche ni aux commandes, ni aux stocks. Elle n’est pas exécutée automatiquement par le build commercial. Son absence n’empêche pas le paiement : le suivi d’achat échoue sans bloquer la commande.

## Importer le conteneur Google Tag Manager

Le conteneur est déjà configuré dans GTM, version **4**, sans publication Live. Ne pas réimporter pour poursuivre cette recette. Le JSON fourni, format d’export GTM v2, contient **5 balises, 5 déclencheurs, 21 variables et un modèle de consentement** ; les étapes suivantes servent à restaurer ou reproduire la configuration après examen.

1. Ouvrir GTM-5C9N4K6J et exporter d’abord sa version actuelle (Admin > Exporter le conteneur).
2. Créer un espace de travail de revue dans ce conteneur existant, sans nouveau compte.
3. Admin > Importer le conteneur > choisir le JSON fourni > sélectionner cet espace.
4. Choisir **Fusionner** et remplacer uniquement les conflits de même nom du périmètre **DYANE -** déjà installé. Examiner tous les conflits. Ne pas renommer ces objets, ce qui créerait une seconde installation, et ne pas choisir Écraser le conteneur.
5. Vérifier le modèle **DYANE - Consent bridge v1** et ses permissions : appel uniquement aux deux fonctions globales de consentement et accès aux types de consentement déclarés. Le fichier `.tpl` séparé permet de réimporter le modèle si nécessaire.
6. Vérifier que la balise de consentement utilise **Consent Initialization**. Toutes les autres balises utilisent uniquement les événements et les destinations du site, jamais All Pages, History Change, clic générique ou soumission générique.
7. Vérifier `send_page_view=false`, Google Signals et personnalisation publicitaire Google désactivés. Le Google tag est exécuté à l’initialisation, une fois par chargement, avec le contexte nettoyé déjà présent dans la dataLayer. Le séquençage le conserve également avant la balise événement GA4 lorsque le consentement arrive plus tard.
8. Les IDs sont lus dans `tracking_config` fourni par les variables d’environnement ; ne pas ajouter de seconde balise GA4/Meta/Clarity dans Next.js ou Netlify.
9. Lancer **Prévisualiser** sur une recette autorisée et contrôler les scénarios ci-dessous. **Ne pas publier Live** sans validation séparée. L’action « Créer une version » a été utilisée pour la recette Latest ; elle ne publie pas le conteneur.

## Google Analytics 4 — actions administrateur

- Vérifier le flux **14771199546**, le domaine et l’ID **G-PWMTG11R5L**. Devise EUR ; fuseau Europe/Paris.
- **Réalisé sur le flux TEST 16474829876 uniquement : mesures améliorées désactivées le 4 décembre.** Les mesures automatiques des changements d’historique, pages vues et formulaires doivent rester désactivées avec cette installation. Le code fournit les pages vues et les formulaires explicitement. Retirer toute ancienne configuration qui recréerait ces événements.
- Laisser Google Signals, collecte de données fournies par les utilisateurs et fonctionnalités publicitaires non nécessaires désactivés. Conservation détaillée : deux mois. Le conteneur limite les cookies Analytics à 180 jours sans prolongation automatique.
- Vérifier que **purchase** est un événement clé ; marquer **generate_lead** si pertinent. Ne pas créer un second achat à partir d’une URL de remerciement.
- Admin > Flux de données > Configurer les paramètres de la balise > Définir le trafic interne : saisir les IP fixes de l’équipe, sans les placer dans le code. Dans les filtres de données, commencer en mode Test, vérifier, puis Actif. Prévoir aussi l’exclusion du trafic développeur pour la recette ; conserver le bouton d’exclusion navigateur pour les IP dynamiques.
- Ajouter les domaines Stripe effectivement utilisés aux référents indésirables afin que le retour du paiement ne crée pas une nouvelle source d’acquisition. Ne pas supprimer tous les référents.
- Créer au besoin les dimensions `form_id`, `tracking_environment`, `first_campaign_source`, `first_campaign_medium`, `first_campaign_name`. Les UTM courants sont transmis en paramètres de campagne standard.
- **Search Console** : Admin > Associations de produits > Associations Search Console > Associer ; sélectionner la propriété déjà vérifiée pour dyaneparis.com, puis le flux **14771199546**. Il faut être propriétaire vérifié Search Console et Éditeur GA4. Publier la collection Search Console dans la bibliothèque des rapports si elle n’est pas visible. Ne pas recréer une propriété Search Console.

## Meta Business — actions administrateur

- Dans Events Manager, vérifier l’appartenance du Pixel/dataset **1029199399507354** à Dyane Paris, son association au compte publicitaire et les autorisations du domaine dyaneparis.com. Examiner toute catégorie de source de données et toute restriction d’événement affichée par Meta.
- Désactiver **Advanced Matching automatique** et la détection/configuration automatique d’événements. Ne pas ajouter des règles d’achat via l’outil visuel : elles doubleraient les événements explicitement fournis. Le code applique aussi `autoConfig=false` et `trackSingle`.
- Aucun jeton CAPI, import de liste clients ou envoi d’e-mails/téléphones n’est ajouté. Le champ `eventID` est préparé ; la CAPI reste inactive.
- Vérifier dans l’interface les règles **alcool**, les pays autorisés et l’âge minimal légal de chaque pays ciblé. Ne jamais cibler des mineurs et ne pas traiter le contrôle d’âge du site comme une dispense des règles publicitaires. En France, les contenus et formats des campagnes doivent également respecter le Code de la santé publique, notamment L3323-2 et L3323-4. L’acceptation d’une balise ou d’un événement dans un test ne constitue pas l’approbation d’une campagne.
- Les restrictions commerciales de Catalogues/Shops et les règles de publicité/mesure sont distinctes : aucune boutique Meta ou catalogue alcool n’est créé. Ne pas activer de campagne ou d’événement que l’interface déclare interdit ; ne pas renommer un produit ou une catégorie pour contourner une restriction.
- Recette : Pixel Helper + Test Events ; vérifier nom, valeur, devise, content_ids et eventID. Rafraîchir le retour de commande et confirmer qu’aucun second Purchase n’apparaît.

## Microsoft Clarity — actions administrateur

- Ouvrir le projet **zngtwckw59**, vérifier le domaine. Ne pas réinstaller le script en dehors de GTM.
- Activer/vérifier Consent Mode ; le code transmet **Consent V2** avec `analytics_Storage=granted` seulement après accord Clarity et `ad_Storage=denied` en permanence.
- Settings > Masking : **Strict**. Le code pose en complément `data-clarity-mask=true` sur le corps du site. Ne pas ajouter d’exception d’unmask aux formulaires, au panier ou aux espaces personnalisés.
- Désactiver le partage publicitaire Microsoft et ne pas relier Microsoft Ads/UET. Ajouter les IP internes dans IP blocking. Vérifier Bot detection.
- Initialisation interdite sur panier, paiement-test, contact, configurateur, personnalisables, sur-mesure et œuvre sur commande, en FR et EN. Le garde de navigation arrête Clarity avant l’entrée dans ces espaces, sans modifier la destination ou l’action du lien. L’enregistrement ne redémarre pas sur le même document après cet arrêt. Le stop utilisé est exposé par le code source officiel Clarity ; le vérifier aussi sur la version réellement délivrée au projet pendant la recette.
- Vérifier les enregistrements réels pour confirmer le masquage et l’exclusion, y compris lors d’une transition SPA et d’un retour arrière. Ne pas confondre un filtre d’affichage de rapports avec une exclusion de collecte.
- Les rétentions de la plateforme doivent être consignées avant activation : notamment 30 jours pour les enregistrements courants et jusqu’à neuf mois pour certains favoris/échantillons selon la documentation Microsoft. Éviter les favoris et le partage public d’enregistrements contenant des parcours clients.

## Sources de trafic et UTM

Les UTM sont des slugs limités à lettres, chiffres, tirets, points et underscores ; source ET medium sont nécessaires. Aucun e-mail, nom de prospect, téléphone, identifiant client ou message. Les premières et dernières campagnes sont conservées dans sessionStorage uniquement après accord audience ou publicité, pour 30 jours maximum, sans identifiant publicitaire ajouté par notre code. Le retour Stripe et la navigation sans UTM ne les écrasent pas. Une fermeture de session de navigateur peut les supprimer plus tôt.

| Canal | utm_source | utm_medium | Exemple utm_campaign |
|---|---|---|---|
| Meta Ads | meta ou facebook/instagram de façon cohérente | paid_social | noel-2026 |
| Instagram organique | instagram | organic_social | bio-2026 |
| Facebook organique | facebook | organic_social | maison-2026 |
| LinkedIn | linkedin | organic_social ou paid_social | hospitality-2026 |
| Relations presse | presse ou nom-du-media | pr | lancement-no1 |
| Prospection B2B | prospection | outreach | hotels-paris-2026 |
| Newsletter | newsletter | email | decembre-2026 |

Exemple : `https://www.dyaneparis.com/?utm_source=meta&utm_medium=paid_social&utm_campaign=noel-2026&utm_content=video-no1`

Ne pas ajouter d’UTM aux liens internes. Sans UTM, GA4 utilise son traitement standard du référencement naturel, des référents et du direct. Un groupe de canaux GA4 personnalisé peut regrouper `pr` et `outreach`. Les outils ne mesurent pas la même chose : Netlify côté serveur peut compter robots et ressources ; GA4/Meta/Clarity ne voient que les parcours permis et non bloqués. L’indicateur de rentabilité Meta nécessite aussi le coût publicitaire, la marge, les frais et les remboursements : le seul revenu attribué ne constitue pas un bénéfice.

## Recette et validation avant production

Déjà exécutable localement : `npm run test:analytics`, `npm run test:stripe`, `npx tsc --noEmit -p tsconfig.app.json`, `npm run build`. Le script `scripts/test-analytics-browser.cjs` utilise Chromium installé localement, un serveur dédié, un faux conteneur de consentement et des réponses de paiement simulées ; il bloque les appels vers les prestataires pour ne pas polluer les comptes officiels. Les ports et chemins de ce script sont ceux de la machine de recette ; l’adapter à une autre machine.

La validation dans les interfaces suivantes reste à faire après import du conteneur et configuration d’une recette réseau autorisée :

1. GTM Preview / Tag Assistant : avant choix, refus, audience seule, Meta seul, Clarity seul, tout accepter, retrait et retour sur le site. Aucun appel Google/Meta/Clarity avant la permission concernée ; pas de ping sans cookies avant accord.
2. DebugView + Temps réel GA4 : une seule page_view à l’arrivée et par changement Next.js, routes FR/EN, produit, panier, retrait, début paiement, lead après succès. Aucun montant ni contenu sensible depuis un formulaire.
3. Stripe sandbox : succès, annulation, refus, paiement différé/en attente, échec, répétition du webhook, multi-onglets et rafraîchissement du retour. Confronter les montants à la session Stripe. Un vrai test de paiement sandbox avec Stripe n’est pas remplacé par les fixtures locales ; aucune carte ou clé réelle n’est requise dans le code.
4. Meta Pixel Helper / Test Events : une seule initialisation, les six événements autorisés, Purchase uniquement après statut payé, même eventID lors des vérifications de déduplication ; ne pas activer CAPI pendant cette recette.
5. Clarity : masquage strict réel, absence d’enregistrements dans les espaces sensibles, navigation SPA, back/forward et retrait. Aucun partage Microsoft Ads.
6. Mobile + ordinateur : commandes de consentement accessibles, aucune régression visuelle, achat toujours disponible sans consentement. Mesurer les Core Web Vitals en conditions représentatives après connexion des vrais outils ; les tests avec scripts bloqués ne prouvent pas l’absence d’impact de leurs versions réelles.
7. Relecture des politiques, contrats des prestataires, durées et garanties de transfert, registre des traitements et preuve de consentement. Cette préparation technique n’est pas une certification juridique de conformité globale.

Après recette et uniquement sur validation : appliquer la migration, préparer les variables de production, publier la version GTM approuvée, activer le mode production et déployer le commit approuvé. Vérifier immédiatement un parcours consenti, un refus et un paiement test autorisé. Retour arrière : remettre le mode désactivé/revenir au déploiement précédent et à la version GTM précédente. Ne supprimer aucune commande ; conserver le registre de déduplication pour éviter des achats rejoués.

## Références officielles consultées

- [Google : Consent Mode Basic et Advanced](https://developers.google.com/tag-platform/security/concepts/consent-mode)
- [Google : API de consentement GTM](https://developers.google.com/tag-platform/tag-manager/templates/consent-apis)
- [Google : e-commerce GA4](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce)
- [Google : association Search Console](https://support.google.com/analytics/answer/10737381)
- [Stripe : confirmation et fulfillment](https://docs.stripe.com/checkout/fulfillment)
- [Microsoft : Consent V2](https://learn.microsoft.com/clarity/setup-and-installation/clarity-consent-api-v2)
- [Microsoft : masquage](https://learn.microsoft.com/clarity/setup-and-installation/clarity-masking)
- [Microsoft : FAQ, exclusions et conservation](https://learn.microsoft.com/clarity/faq)
- [Microsoft : stop/start dans le code officiel](https://github.com/microsoft/clarity/blob/master/packages/clarity-js/src/clarity.ts)
- [Netlify : désactiver le RUM](https://docs.netlify.com/manage/monitoring/real-user-monitoring/)
- [CNIL : cookies et mesure d’audience](https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience)
- [CNIL : recommandation sur le choix accepter/refuser](https://www.cnil.fr/sites/default/files/2026-01/recommandation_cookies_consolidee.pdf)
- [Meta : standards publicitaires, dont restrictions alcool](https://www.facebook.com/business/learn/lessons/advertising-standards-best-practices)
- [Meta : responsabilités relatives aux données](https://www.facebook.com/business/data-privacy/compliance)
- [Légifrance : L3323-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000034110404/)
- [Légifrance : L3323-4](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049070860/)

### Réceptions réelles vérifiées le 4 décembre

- **GA4 TEST** : Temps réel de la propriété 567145493 affiche `page_view`, `view_item`, `add_to_cart`, `begin_checkout` et **deux `purchase` pour deux commandes fictives distinctes**. Ces derniers sont des événements clés. Les deux commandes ont des UUID différents ; aucun nouvel achat lors du rechargement de leur confirmation. DebugView n’est pas déclaré vérifié.
- **Meta TEST** : requêtes réelles vers 1189543233539533 ; Test Events affiche « Traitement terminé » pour PageView, ajout au panier, paiement initié et les deux achats, avec les eventID `purchase_<UUID>` correspondants. ViewContent également confirmé dans Test Events à 10:39:51. La page Paramètres du dataset reste bloquée en chargement : la désactivation d’Advanced Matching et des événements automatiques côté compte reste à confirmer ; le modèle applique déjà `autoConfig=false` et ne fournit aucun champ personnel.
- **Clarity TEST** : SDK znpbb1q1co et collecteur réels ; réponses HTTP **204**. Masquage **Strict** enregistré, Microsoft Ads non associé et consentement publicitaire Microsoft refusé. Le traitement est ensuite devenu disponible : tableau de bord TEST à une session, trois chargements de la même fiche produit. Relecture de l’enregistrement : textes, liens et champs remplacés par des puces de masquage ; aucune page panier, paiement ou contact dans cette session. Les ressources visuelles locales sont partiellement indisponibles après arrêt du serveur de recette, ce qui limite le contrôle des images.
- **Consentement distant** : avant choix/refus puis rechargement, aucun script GTM/GA4/Meta/Clarity. Audience seule : Google TEST uniquement. Autorisation complète : trois destinations TEST. Retrait : rechargement sans les trois scripts. Préférences et refus contrôlés en FR/EN à 390 px, sans débordement horizontal. Les compteurs de diagnostic n’ont montré aucun identifiant officiel de destination ; l’ID du conteneur GTM est commun mais son snippet utilise exclusivement l’environnement Latest non publié.
- **Doublons de navigation** : désactivation des mesures améliorées GA4 TEST après constat d’événements automatiques concurrents. Deux navigations successives (panier → œuvres → presse) donnent ensuite un seul `page_view` GA4 et un seul PageView Meta chacune. Garder cette configuration et la vérifier avant activation officielle.
- **Stripe** : deux paiements réellement confirmés dans **Stripe Sandbox**, `livemode=false`, données et stock fictifs locaux. Un Checkout hébergé puis le parcours commercial **Elements** intégré, adresse FR et carte 4242. Pour Elements, événement signé relayé vers le vrai endpoint webhook **local**, réponse 200 y compris à sa répétition ; une seule transition et un seul signal par commande/finalité. Aucune livraison webhook distante déclarée validée : la protection privée Netlify est maintenue. Aucun e-mail réel envoyé, aucune donnée bancaire réelle, aucune base commerciale de production utilisée.

Les statuts réseau non exposés par Resource Timing ne sont pas assimilés à des réponses HTTP réussies. Les interfaces GA4/Meta constituent les confirmations de traitement ; Clarity est confirmé au niveau du collecteur uniquement.

Les **112 tests** de la suite et TypeScript passent. Compilation locale réussie et Deploy Preview Netlify `6b1284b6a4d6b827a5c09957` prêt au commit a47133d. Le build précédent a échoué sur un faux positif de secrets scanning concernant un libellé public GTM ; les exemples ont été corrigés sans désactivation du scanner ni exclusion de clés. 116 pages FR/EN et les liens internes sont contrôlés de nouveau après les correctifs.

### Vérifications restantes avant validation de production

1. Raccorder le Deploy Preview à une base de commandes sandbox explicitement identifiée et à ses services Stripe TEST. Le panier distant conserve sa protection en cas de disponibilité non vérifiable ; ne pas utiliser la base de production comme solution de repli. La SSO Netlify bloque potentiellement Stripe : ne pas l’enlever sans examen de la solution de protection.
2. Confirmer les réglages Meta lorsque Paramètres charge, l’état des restrictions alcool et les paramètres précis des événements dans Test Events. Ne pas activer CAPI, catalogue, campagne ou paiement réel.
3. Poursuivre la recette des enregistrements Clarity sur d’autres parcours et appareils. La première session traitée est relue et masquée, sans page sensible ; elle ne constitue pas un contrôle exhaustif de tous les parcours futurs.
4. DebugView, wallets, 3-D Secure et scénarios de paiement refusé/différé à vérifier avec les moyens TEST appropriés. Les contrôles automatisés ne sont pas présentés comme une recette manuelle de chaque portefeuille.
5. Revue visuelle et réglementaire de l’avertissement de vente aux mineurs sans cadre, puis validation explicite du commit et de l’activation avant toute publication. La maquette n’est pas une certification juridique.
