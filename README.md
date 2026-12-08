# IELTS Mock Test

An interactive IELTS Academic practice test for students: Listening, Reading, Writing and Speaking, with step-by-step hints, band scores, an answer review, teacher-set timing and a plagiarism check.

Everything is in one HTML file. It runs in any modern browser with no server and no install.

## Files

| File | What it is |
|---|---|
| `index.html` | The full test, including the **Teacher** tab (test settings, class results, plagiarism check). |
| `student-test-full-length.html` | Student copy: full-length timing, practice mode, no Teacher tab. Send it to students directly. |
| `ielts-results-inbox.gs` | Google Apps Script that collects finished tests in a Google Sheet (optional). |

## Use it on GitHub Pages

1. In this repository, open **Settings → Pages**.
2. Under **Source**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.
3. After a minute the test is live at `https://<your-username>.github.io/<repository-name>/`.

### Set the test time with the link

Add an ending to the link to set minutes per section (`l` Listening, `r` Reading, `w` Writing, `s` Speaking; `0` leaves a section out):

- `#t-l15-r30-w60-s14`: practice mode, full length
- `#exam-l10-r20-w40-s0`: exam mode, 70 minutes, no Speaking
- add `-np` at the end to block copy and paste, for example `#exam-l15-r30-w60-s14-np`

The Teacher tab builds this ending for you, and can also download a student file with the settings built in.

## Collecting answers

- **Result codes (works everywhere):** students press **Copy result code** on the Results page and send it to the teacher, who pastes it into the Teacher tab.
- **Google Sheets (automatic):** follow the steps at the top of `ielts-results-inbox.gs`, then paste the web-app link into **Teacher → Test settings → Results inbox link**.

## What students' reports include

Answers to every question, hints used, both essays, speaking answers, how much of each essay was typed or pasted, and how often the student left the test window. The plagiarism check in the Teacher tab compares essays with each other, with the hint model answers, and with any source text the teacher pastes.

## Notes

- Listening audio uses the browser's built-in English voice.
- AI writing feedback, Claude voices and dictation only work when the page is opened as a Claude artifact by a signed-in user. Elsewhere, students and teachers enter Writing and Speaking bands by hand.
- The practice charts and texts are written for this test; the chart data is invented.
