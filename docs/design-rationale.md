For teams; a learner working alone can delete this file.

# Design rationale

Why your site looks and behaves the way it does. It is read by whoever changes the design later, so
they know what each choice protects.

**How to fill in this file**

- Write your own text in the lines and tables under each grey box.
- Replace every TODO, and the hint after it, with your own text. A section that still holds a TODO
  counts as not filled in.
- Delete a line or a table row that you do not use.
- The grey boxes are guidance. The course's checks do not read them, so you may keep them or delete
  them. In the editor, a box is every line from the one that starts with `<table` to the line
  `</td></tr></table>`: to delete a box, delete all of those lines.

Write under the title who wrote this document, by first name or GitHub username.

## Sketches

<table width="100%"><tr></tr><tr><td>

**Guidance.** Show your first sketches of the main pages, at phone width and at laptop width, and
say in a few lines what you changed between them. Photos of paper sketches are fine.

Upload each picture to the `docs/` folder on GitHub (**Add file**, then **Upload files**), and show
it with a line such as `![Home page sketched at phone width](sketch-home-phone.jpg)`. Give the file
a name without spaces, and write that name with the same capitals. Keep faces and names out of the
photos.

**Example:** In the first sketch the reservation form was on a page of its own. In the second it is
on the event's page, under the seats left, so that the user sees both at once.

</td></tr></table>

- **Our sketches:** As only the blog was different from the starter in terms of functionality and user tasks, we only made sketches for that page, because we didn't have an existing layout.

  <img src="blog-sketch.jpg" alt="Blog post layout and blog card sketched for desktop width" width="600">

- **What we changed between them:** During the implementation we added topic tags and a return button to the blog posts.

## Palette and type

<table width="100%"><tr></tr><tr><td>

**Guidance.** Define each colour once, as a custom property (a CSS variable) in
`src/app/(site)/globals.css`, and write one row per colour. Then write one row per pair of text
colour and background colour, with the contrast ratio you measured. Normal text needs at least 4.5:1,
and large text at least 3:1. Add rows as you need them.

**Example:** Text `#1d3557` on the page background `#f8f5ee`: 11.35:1, measured with WebAIM's
Contrast Checker. We chose a warm background because the library's own posters use one.

</td></tr></table>

| Colour (its name and value) | What it is used for |
| --- | --- |
| Cream (canvas) `#F7F3EA` | Page background |
| Dark pine green (forest) `#263B2A` | Main text, links and main buttons |
| Terracotta `#B87960` | Brand colour, card offsets, focus outlines, errors |
| Sage green `#AEB99A` | Accents; a lighter tint is behind beginner badges |
| Sand `#D9C5A5` | Accents; a lighter tint is behind the other level badges |
| Oat `#E8D2B8` | Home page intro and footer background |
| Muted moss `#D9DDC7` | Page title blocks and notices |
| Soft green-grey `#596653` | Less important text |

| Text colour | Background colour | Contrast ratio | Measured with |
| --- | --- | --- | --- |
| `#263B2A` | `#F7F3EA` | 10.89:1 | Calculated with the WCAG formula |
| `#596653` | `#F7F3EA` | 5.50:1 | Calculated with the WCAG formula |
| `#263B2A` | `#E8D2B8` | 8.24:1 | Calculated with the WCAG formula |
| `#263B2A` | `#D9DDC7` | 8.68:1 | Calculated with the WCAG formula |

- **Our fonts and sizes:** Hanken Grotesk, for headings and body text. Sizes are set in `rem`, so they grow if a visitor chooses larger text.

  | Text on the home page | Size | Weight | Line height |
  | --- | --- | --- | --- |
  | Main title | 42 to 72 px, grows with the screen | 900 | 1.02 |
  | Section headings | 30 px | 850 | 1.2 |
  | Card titles | 24 px | 850 | 1.3 |
  | Intro text | 20 px | 400 | 1.55 |
  | Body text | 17 px | 400 | 1.65 |
  | Small labels and footer note | 14 px | 700 for labels, 400 for the note | 1.5 |

- **Why these colours and fonts fit our users:** TODO:

## Layout at phone and laptop width

<table width="100%"><tr></tr><tr><td>

**Guidance.** Write one row per main page: how it is laid out at each width. The starter's checks
look at both widths.

**Example:** On a phone, the events are one column of cards and the filters open from a button. On a
laptop, the cards are three in a row and the filters stay visible on the left.

</td></tr></table>

| Page | On a phone (390 px wide) | On a laptop (1100 px wide) |
| --- | --- | --- |
| All pages | The logo is on top, with the menu on two rows below it. The footer is stacked. | The logo is on the left and the menu is on one row on the right. The footer has the site name on the left and links on the right. |
| Home | The intro text comes first, with the photo below it. Workshop and blog cards are in one column. | The intro text is on the left and the photo on the right. Workshop and blog cards are three in a row. |
| Workshops | The filters are stacked. Cards are in one column, with the photo on top. | The filters are on one row. Cards are two in a row, with the photo on the left of each card. |
| Workshop page | One column: "At a glance" and the instructor come before the description and the booking form. | The description and booking form are on the left, "At a glance" and the instructor on the right. |
| Blog | The search and topic filter are stacked. Cards are in one column. | The search and topic filter are on one row. Cards are two in a row. |
| Blog post | The title block has the text first, with the photo below it. | The title block has the text on the left and the photo on the right. |
| About and Contact | One column. | One wider column. |

## The principles we applied

<table width="100%"><tr></tr><tr><td>

**Guidance.** Name three to five design principles, each with the place on your site where it shows.
Four principles to start from:
- **Visibility of system status** (Nielsen's first heuristic): the site shows what is happening.
- **Error prevention** (also one of Nielsen's ten heuristics): the design stops the most common
  mistake before a user makes it.
- **Fitts's Law:** a large target close to the finger or the pointer is easy to hit.
- **Signifiers:** a button looks like a button, and colour is never the only signal.

The course's module on user experience teaches more: visual perception, the other heuristics of
Nielsen's ten, and UX patterns with their trade-offs.

**Example:** Visibility of system status: each event says how many seats are left. It shows on the
events list and on each event's page.

</td></tr></table>

| Principle | What we did | Where it shows on our site |
| --- | --- | --- |
| Visibility of system status | We show users where they are and what is available. | The menu frames the current section, each session shows how many places are left, and the button says "Saving your booking…" while it works. |
| Recognition rather than recall | We put the facts users compare on the card itself. | Workshop cards show the level, length and price, so users do not have to open each one. |
| Error prevention and recovery | We mark what is needed before sending, and explain problems in words. | The booking form marks fields as required or optional. After a mistake, a box lists each problem and the typed details stay in the form. |
| Signifiers | We make buttons look like buttons, and never use colour as the only signal. | The main button is solid dark green and the second one is outlined. Level badges also say "Beginner" or "Intermediate" in words. |

## Forms and feedback

<table width="100%"><tr></tr><tr><td>

**Guidance.** For each form, write what the user sees in each of the seven states. Where a state
cannot happen on a form, say so. Copy the two parts below for each further form. The states:
- **Empty:** what is required and what is optional.
- **Pending:** the request is on its way.
- **Invalid:** an answer is missing or wrong.
- **Full:** a rule refused the request, for example because the last seat was taken.
- **Failed:** the request did not get through, or no answer came back.
- **Repeated:** the same request was sent twice.
- **Saved:** the confirmation, which says honestly what happened.

**Example:** Full: the last seat was taken while the user was typing. The message says that the
event is full, the event now shows "Full", and the name and e-mail address stay in the form.

</td></tr></table>

**Form:** Booking form ("Book your place"), on each workshop's page

| State | What the user sees |
| --- | --- |
| Empty | Each field is marked "(required)" or "(optional)". Sessions show how many places are left, and a notice says that payment is only possible in person. |
| Pending | The button changes to "Saving your booking…" and cannot be pressed again. Screen readers announce the same text. |
| Invalid | A "Not saved" box at the top lists each problem with a link to its field, and each field shows its own message, such as "Enter your first name." What the user typed stays in the form. |
| Full | A full session shows "Full" and cannot be chosen. If the last place goes while the user is typing, the form says "This session is full. Choose another session." and keeps the other details. |
| Failed | If the server has a problem, the form says the booking was not saved and asks the user to try again in a minute. If no answer comes back, it says "Not confirmed", because the booking may have been saved, and that trying again will not book twice. The details stay in the form. |
| Repeated | Sending the same form twice saves one booking and opens the same confirmation. If the session or e-mail address was changed after saving, the form asks the user to reload the page to make another booking. |
| Saved | A confirmation page says "Your booking is saved." and shows the workshop, time and place. It repeats that payment is in person and that this is a practice project, so no one will contact the user. |

## What makes it our own

<table width="100%"><tr></tr><tr><td>

**Guidance.** Say what differs from the starter beyond its colours: layout, fonts, images, words.
For a choice you kept from the starter, say why it fits your users.

**Example:** Every event card starts with its date in large type, because users look for a day
first. We kept the starter's form layout, because most of our users reserve on a phone.

</td></tr></table>

- **What differs from the starter:** TODO: layout, fonts, images, words
- **What we kept from the starter, and why it fits our users:** TODO:
