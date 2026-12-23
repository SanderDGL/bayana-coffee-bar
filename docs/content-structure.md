For teams; a learner working alone can delete this file.

# Content and structure

Written by: [vul hier jullie voornaam of GitHub-gebruikersnamen in]

## 1. Content inventory

| Content | User question | Source | Kept up to date by | Pages | Status |
|---|---|---|---|---|---|
| Workshopinformatie | Welke workshops kan ik volgen en wat leer ik? | Workshopbeschrijvingen van Bayana | Workshopbeheerder | Home, Workshops, Workshopdetail | written |
| Workshopmomenten | Wanneer vindt een workshop plaats en zijn er plaatsen vrij? | Workshopplanning | Workshopbeheerder | Workshopdetail, Boeking | written |
| Boekingen | Hoe kan ik een plaats reserveren? | Ingevoerde boekingsgegevens | Workshopbeheerder | Boeking, Bevestiging | written |
| Instructeurs | Wie geeft de workshop? | Biografie en foto van de instructeur | Workshopbeheerder | Workshopdetail | written |
| Blogartikelen | Welke informatie en tips zijn er over koffie? | Artikelen van de vaste blogauteur | Blogbeheerder | Home, Blog, Blogdetail | written |
| Blogtopics | Over welk koffieonderwerp gaat een artikel? | Onderwerp van het artikel | Blogbeheerder | Blog, Blogdetail | written |

## 2. Content model

| Collection | Its fields |
|---|---|
| Workshops | title, slug, description, learningOutcomes, recommendedFor, duration, location, price, instructor (relationship) |
| WorkshopSessions | workshop (relationship), date, startTime, endTime, capacity |
| Bookings | workshopSession (relationship), firstName, lastName, email |
| Instructors | name, photo, biography |
| BlogPosts | title, slug, excerpt, content, image, author, publishedAt, topics (relationship) |
| Topics | name, slug, description |

### Relations

| Relation between | One-to-many or many-to-many |
|---|---|
| Instructors – Workshops | One-to-many |
| Workshops – WorkshopSessions | One-to-many |
| WorkshopSessions – Bookings | One-to-many |
| BlogPosts – Topics | Many-to-many |

**Our many-to-many:** BlogPosts and Topics. Each blog article displays its topics on the blog detail page. Each topic page displays all articles associated with that topic.

**Our drawing:** To be added as `content-model.jpg` in the `docs/` folder.

## 3. Sitemap

| Page | Address | Its job | Leads to |
|---|---|---|---|
| Home | `/` | Bayana voorstellen en workshops en blog uitlichten | Workshops, Blog, About |
| Workshops | `/workshops` | Overzicht van de drie workshops | Workshopdetail |
| Workshopdetail | `/workshops/<slug>` | Informatie, instructeur en beschikbare sessies tonen | Boeking |
| Boeking | `/booking/<session-id>` | Gegevens invullen en één plaats reserveren | Bevestiging |
| Blog | `/blog` | Artikelen doorzoeken en filteren op topics | Blogdetail, Topics |
| Blogdetail | `/blog/<slug>` | Volledig artikel en bijbehorende topics tonen | Blog, Topic |
| Topics | `/topics/<slug>` | Artikelen per onderwerp tonen | Blogdetail |
| About & Contact | `/about` | Verhaal, missie en contactgegevens tonen | Home |

| Page that does not count | Address |
|---|---|
| Confirmation page | `/booking-confirmation` |
| Privacy page | `/privacy` |
| Not-found page | `/404` |

## 4. Navigation labels

- **The words in our main menu:** Home, Workshops, Blog, About & Contact.
- **Why users will understand these words:** The labels are short, familiar and clearly indicate what visitors can find on each page. Workshops and Blog directly reflect the two main purposes of the website.

## 5. Each user task, step by step

**Task 1: Book a workshop**

1. On the home page, the user selects "Workshops".
2. The workshops page displays the three available workshop types. The user selects a workshop.
3. The workshop detail page displays its description, learning outcomes, instructor and available sessions.
4. The user selects a session and chooses "Book your place".
5. The booking form asks for first name, last name and email address.
6. The user submits the form and sees the booking confirmation.

**Task 2: Find and read a blog article**

1. On the home page, the user selects "Blog".
2. The blog page displays the available articles and offers search and topic filters.
3. The user searches for an article or selects a topic.
4. The filtered results are displayed and the user opens an article.
5. The blog detail page displays the complete article and its associated topics.
