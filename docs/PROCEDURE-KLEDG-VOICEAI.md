# VOICEAI · Factures fournisseurs et rapprochement bancaire

## Enregistrer la facture

1. Sélectionner la société et le fournisseur. Rechercher le numéro de facture d’origine parmi les achats existants pour éviter un doublon.
2. Archiver le PDF original. Vérifier la référence, les dates, la devise, le montant et la TVA à partir de la facture.
3. Préparer la facture fournisseur et son écriture d’achat. Contrôler le compte de charge, le compte fournisseur, son auxiliaire et le total de l’écriture.
4. Après approbation, vérifier que la facture est enregistrée. Relever le statut de l’écriture et ouvrir le PDF depuis le détail de l’écriture d’achat.

## Rapprocher le règlement

1. Pour un paiement intégral, comparer le fournisseur, la référence, la devise, le montant et la date au débit bancaire. Vérifier que le débit est encore disponible. Traiter séparément les paiements partiels ou groupés, les avances et les écarts de change selon les justificatifs.
2. Préparer le règlement de cette facture contre le débit identifié. Vérifier le débit du compte fournisseur avec son auxiliaire et le crédit du compte bancaire.
3. Après approbation, exécuter le règlement et relire la transaction. Vérifier son statut rapproché et la référence de l’écriture à laquelle elle est liée. Contrôler aussi le statut de validation du règlement, le solde de la facture et le lettrage du compte fournisseur.
4. Si la demande expire ou si les données changent après préparation, relire d’abord la facture et le débit. Préparer un nouvel aperçu pour la seule opération encore manquante.

## Vérifier le PDF depuis la banque

Dans la liste des transactions, ouvrir le trombone sur la ligne du débit. Vérifier que le PDF s’ouvre et porte le numéro du fournisseur et le montant attendus. Si la colonne affiche « Aucune », rattacher le PDF déjà archivé au débit correspondant, puis refaire le contrôle depuis cette même ligne. Consigner toute pièce manquante.

## Twilio, OpenAI API et abonnements ChatGPT

**Twilio.** Conserver l’avis de chaque recharge, la facture mensuelle de télécommunications et le relevé du portefeuille. Une recharge FINOM augmente l’avance fournisseur (débit 4091, crédit 512). Si le module achats a déjà enregistré cette avance contre le 401 Twilio, le règlement solde le 401. Pour une recharge payée personnellement pour VOICEAI, identifier le payeur et la pièce avant de créditer son compte courant d’associé. Documenter séparément tout abandon de créance. Reprendre le solde d’ouverture justifié. À réception de la facture de consommation, enregistrer la prestation au débit du compte de charge et au crédit du 401 Twilio. Imputer la part prélevée sur le portefeuille au débit du 401 et au crédit du 4091. Lettrer la facture. Rapprocher mensuellement les crédits achetés, la consommation, les taxes, les autres mouvements et le solde final en devise. Évaluer les avances consommées à leur valeur comptable et justifier séparément les écarts de règlement.

**OpenAI API, organisation Yota.** Les factures « Auto-reload » documentent des crédits prépayés. Archiver chaque PDF et rapprocher son règlement. Exporter chaque mois les coûts de l’organisation, tous projets concernés, et conserver les mouvements et soldes des crédits payants et promotionnels. Distinguer consommation, expiration et remboursement. La consommation peut être justifiée par ces relevés même en l’absence de seconde facture. Rattacher la consommation au mois du service. Libellé type : « OpenAI Yota – consommation de mai 2026 ». Réserver le numéro de facture fournisseur à la pièce d’achat. Pour l’écriture de consommation, utiliser une référence interne de période et joindre le relevé et le calcul en euros. Un débit bancaire et une recharge ne justifient pas une seconde charge.

Pour les avances déjà suivies au 4091, débiter la charge et créditer le 4091 au coût historique des crédits payants consommés. Le solde en euros doit correspondre aux crédits payants restant à utiliser. Documenter la méthode d’affectation des lots, les arrondis et tout solde reconstitué. Les crédits gratuits gardent une valeur d’achat nulle. Si une facture définitive de consommation est émise, enregistrer la charge contre le 401 puis imputer l’avance sur ce compte. Contrôler les écritures de consommation déjà passées avant cette opération.

Le 4091 convient à une avance sur des prestations futures. Pour une prestation ou un droit facturé d’avance et enregistré en charge à l’achat, le PCG prévoit le compte 486 pour la part relative à une période ultérieure. Déterminer le traitement d’après les droits achetés et les conditions du fournisseur. Documenter une seule méthode par contrat. Contrôler la TVA à partir des factures et du régime de VOICEAI applicable à leur date. Une sortie du portefeuille ne génère pas une seconde TVA sur la même base. [Plan comptable général, comptes 4091 et 486](https://www.anc.gouv.fr/plan-comptable-general-0) · [OpenAI, facturation prépayée](https://help.openai.com/en/articles/8264644-setting-up-and-managing-prepaid-api-billing)

**ChatGPT sur abonnement.** Vérifier le produit, le titulaire et la période sur la facture. Enregistrer l’abonnement en charge contre le fournisseur, puis rapprocher son règlement. À l’arrêté, reporter au 486 la part d’une période future comptabilisée d’avance. Traiter séparément les crédits API éventuellement attribués. [OpenAI, facturation de ChatGPT et de la plateforme API](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform)
