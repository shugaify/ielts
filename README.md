# IELTS Mock Test

**إعداد وبرمجة: الدكتور عثمان محمد الشقيفي**  
Prepared and programmed by Dr. Othman Mohammed Al-Shuqaifi

An interactive IELTS Academic practice test for students: Listening, Reading, Writing and Speaking, with step-by-step hints, band scores, an answer review, teacher-set timing and a plagiarism check.

Everything is in one HTML file. It runs in any modern browser with no server and no install.

## Files

| File | What it is |
|---|---|
| `index.html` | The student test. It has no Teacher tab. |
| `ielts-results-inbox.gs` | Google Apps Script that collects finished tests in a Google Sheet (optional). |

The teacher tools (test settings, class results, class report, plagiarism check) are in `teacher.html`, which is encrypted with the teacher's password (AES-256, key derived with PBKDF2). Without the password the file cannot be read, even in its code. The Google script shares results only with the same password (script property `TEACHER_KEY`).

## Use it on GitHub Pages

1. In this repository, open **Settings → Pages**.
2. Under **Source**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.
3. After a minute the test is live at `https://shugaify.github.io/ielts/`.

## Test links

The teacher makes test links in **Teacher → Test settings**: minutes per section, practice or exam mode, and whether pasting is blocked. Each link carries a check code, so if a student edits the link to change the time or mode, the test refuses to open. A student who opens the page without a teacher link gets the default practice test, and their result is marked "Not opened with your test link" in the teacher's table.

## Finishing over several sessions

Answers, timers and voice recordings are saved on the student's device, so a student can close the page and continue later on the same device and browser. Each finished section is sent to the teacher's sheet straight away: every student has one row, and its Progress column shows how far they got. If sending fails (no connection), the page tries again the next time it is opened.

In **Test settings**, **One sitting** makes a section's clock keep running even when the page is closed, like a real exam. Without it, the clock pauses while the page is closed.

## Collecting answers

- **Result codes (work everywhere):** students press **Copy result code** on the Results page and send it to the teacher, who pastes it into the Teacher tab.
- **Google Sheets (automatic, set up):** when a student finishes the last section, the result is sent to the teacher's "IELTS results" Google Sheet. The inbox link is built into `index.html`. The script is in `ielts-results-inbox.gs`.

## Study helper (Noor and Sami)

On the Start page each student chooses Boy or Girl (this is not sent to the sheet). Girls get Noor and boys get Sami. The character floats in the corner during each section. If a student does nothing for 45 seconds she offers help: a strategy tip for the current section, or the time left on the section clock. She warns once when 5 minutes are left. She stays quiet while audio plays or a recording runs, never gives answers, sends nothing and stores nothing. In exam mode she tells the student she helps with method and time only.

## Notes

- Listening audio uses the browser's built-in English voice.
- AI writing feedback, Claude voices and dictation work only inside Claude. Elsewhere, Writing and Speaking bands are entered by hand.
- The chart data in Writing Task 1 is invented for practice.
