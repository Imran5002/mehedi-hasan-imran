# Portfolio

Portfolio of Mehedi Hasan Imran. Built with Next.js, React, Three.js and Motion, and hosted on Vercel. Every commit to `main` goes live by itself.

## Put it live

Everything here works in the browser. Nothing needs to be installed.

1. On https://github.com/new create a **Public** repository named `portfolio`.
2. Press **uploading an existing file**. Open this folder on your computer, press Ctrl + A, drag everything into the page and press **Commit changes**.
3. On https://vercel.com/new press **Import** next to `portfolio`. If it is not listed, press **Adjust GitHub App Permissions** and give Vercel access to it.
4. Change nothing else and press **Deploy**.

## Turn on editing at /admin

You can open `/admin` right away and try changes. Saving needs this setup once.

1. On GitHub open **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**. Under **Repository access** choose only `portfolio`. Under **Permissions > Contents** choose **Read and write**.
2. In Vercel open the project, then **Settings > Environment Variables**, and add:

| Name | Value |
| --- | --- |
| `ADMIN_PASSWORD` | A password of 12 or more characters |
| `GITHUB_REPO` | `Imran5002/portfolio` |
| `GITHUB_TOKEN` | The token from step 1 |

3. Open **Deployments**, choose **Redeploy** on the newest one and wait until it is ready.

Never write the password or the token in the repository. When the token expires, make a new one and replace it in Vercel.

## Add a job, course, project or anything else

Open `/admin` on your site. You see your own page with an **Add** button on every section.

1. Press **Add** on the section, for example **+ Add job** in Career and education. A form page opens.
2. Fill it in. The right side shows how the entry will look in your CV.
3. Press the Add button at the bottom. The entry goes to its place by date, on the website and in the CV.
4. Enter your password at the bottom of the screen and press **Save changes**. The live site and the CV update in about a minute.

Every entry also has **Edit** and **Delete**, and every section has **Up**, **Down**, **Hide** and **Delete section**. **Undo** takes back the last change. **+ Add** at the bottom also makes a whole new section. **All settings** opens every other text, link and colour choice.

In the form, **Where it appears** puts an entry on the website and in the CV, or in only one of them.

## The CV

The CV is a PDF made from the same content, so there is no file to upload. Visitors download it at `/cv.pdf`. It stays within two pages where it can by showing fewer points for each project.

Your phone number is on the website and in the CV, so anyone can see it. To remove it, open **All settings > Profile** in `/admin` and empty **Phone number**. The **CV** button there then lets you add a number to your own copy only.

## Where things are

| Path | Holds |
| --- | --- |
| `content/site.json` | All text, links, dates and chart numbers |
| `content/prices.json` | One day of hourly electricity prices in Finland, for the last shape of the data story |
| `lib/net.js`, `components/Network.js` | The small neural network at the top of the page: how it learns, and how it is drawn |
| `components/` | Page sections, 3D scenes, the editor and its forms |
| `lib/forms.js` | The fields of each form and where a new entry goes |
| `lib/cv.js`, `lib/pdf.js` | Turn the content into the CV |
| `app/globals.css` | Colours and layout |
| `app/api/save/route.js` | Saves edits to GitHub |
| `public/` | Photo, screenshots and uploads |
