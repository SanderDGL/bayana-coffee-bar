# BAYANA CAFÉ BAR — projectstatus

## Waar staat dit project?
Deze projectkopie is inhoudelijk verder omgebouwd naar Bayana Café Bar. De oude clinic-, time-slot-, repair- en members-onderdelen zijn uit de actieve Payload-configuratie en de publieke routes gehaald. De workshopboekingen gebruiken `workshopSession`, `firstName`, `lastName`, `email` en behouden `name` voor de course-check. De blog gebruikt de Payload-collecties in plaats van hardgecodeerde voorbeeldartikelen.

**Belangrijke beperking:** de omgeving waarin deze kopie is aangepast kon de npm-afhankelijkheden niet volledig installeren. Daardoor konden Payload-typegeneratie, TypeScript, lint, Vitest, database-migratie en browserchecks niet worden uitgevoerd. De nieuwe SQL-migratie is toegevoegd maar nog niet tegen PostgreSQL/PGlite gevalideerd. Beschouw dit dus als een uitgebreide Bayana-kandidaat, niet als een bewezen productieklare release.

## Wat is aangepast
- Bayana-brandcontent en drie koffieworkshops (Manual Brewing, World of Drip Coffee, Coffee Cupping).
- Payload-model voor Workshops, WorkshopSessions, Bookings, Instructors, BlogPosts en Topics.
- Seeddata voor docent, workshops, workshopmomenten, topics, blogartikelen, home/about/contact/privacy en site facts.
- Publieke blog met database-inhoud, zoekveld en topicfilter.
- Oude account-/clinicroutes en oude collectie-registraties verwijderd.
- `bookings.name` en `src/course-check.config.ts` behouden.
- Bayana-migratie toegevoegd als `20261223_230000_bayana_model`.

## Nog verplicht vóór gebruik
1. `npm ci` succesvol uitvoeren met Node 22.
2. `npm run generate` uitvoeren zodat `src/payload-types.ts` aansluit op de definitieve collecties.
3. TypeScript- en lintfouten oplossen.
4. De nieuwe migratie op een lege, lokale testdatabase uitvoeren en valideren.
5. Seed, boekingen, capaciteit, course-check en browserflows testen.
6. Pas daarna de release-zip gebruiken voor GitHub/Vercel.

**Databasewaarschuwing:** de Bayana-migratie verwijdert oude Campus Cycle-tabellen en oude boekingen. Voer ze nooit uit op een database waarvan de bestaande gegevens behouden moeten blijven. Gebruik eerst een volledig lege lokale/testdatabase.
