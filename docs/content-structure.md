For teams; a learner working alone can delete this file.

# Content and structure

Written by: Servaasduymm

## Content inventory

| Content | User question | Source | Kept up to date by | Pages | Status |
|---|---|---|---|---|---|
| Workshop information | Which workshops can I follow and what will I learn? | Bayana workshop descriptions | Workshop manager | Home, Workshops, Workshop detail | written |
| Workshop sessions | When does a workshop take place and are there places left? | Workshop schedule | Workshop manager | Workshop detail, Booking | written |
| Bookings | How can I reserve a place? | The booking details users enter | Workshop manager | Booking, Confirmation | written |
| Instructors | Who gives the workshop? | Biography and photo of the instructor | Workshop manager | Workshop detail | written |
| Blog articles | What information and tips are there about coffee? | Articles by the regular blog author | Blog manager | Home, Blog, Blog detail | written |
| Blog topics | Which coffee topic is an article about? | Topic of the article | Blog manager | Blog, Blog detail | written |

## Content model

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

**Our drawing:** ![Our content model](content-model.png)

## Sitemap

| Page | Address | Its job | Leads to |
|---|---|---|---|
| Home | `/` | Introduce Bayana and highlight the workshops and the blog | Workshops, Blog, About |
| Workshops | `/workshops` | Overview of the three workshops | Workshop detail |
| Workshop detail | `/workshops/<slug>` | Show the information, the instructor and the available sessions | Booking |
| Booking | `/booking/<session-id>` | Fill in details and reserve one place | Confirmation |
| Blog | `/blog` | Search articles and filter them by topic | Blog detail, Topics |
| Blog detail | `/blog/<slug>` | Show the full article and its topics | Blog, Topic |
| Topics | `/topics/<slug>` | Show the articles per topic | Blog detail |
| About & Contact | `/about` | Show the story, the mission and the contact details | Home |

| Page that does not count | Address |
|---|---|
| Confirmation page | `/booking-confirmation` |
| Privacy page | `/privacy` |
| Not-found page | `/404` |

## Navigation labels

- **The words in our main menu:** Home, Workshops, Blog, About & Contact.
- **Why users will understand these words:** The labels are short, familiar and clearly indicate what users can find on each page. Workshops and Blog directly reflect the two main purposes of the website.

## Each user task, step by step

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
