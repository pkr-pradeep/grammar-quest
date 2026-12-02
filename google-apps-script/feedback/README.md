# Connect the in-app feedback form to Google Forms

The app's custom feedback popup sends its answers to the existing Google Form through a form-bound Apps Script web app. This keeps responses in the Google Form's Responses tab. The standard Forms REST API cannot submit responses; the Apps Script Forms service can.

## Deploy the endpoint

1. Open the **Grammar Quest - Beta Feedback** form.
2. In the form editor, choose **Extensions → Apps Script**.
3. Replace the editor contents with [`Code.gs`](./Code.gs) and save the project.
4. Choose **Deploy → New deployment → Web app**.
5. Set **Execute as** to your account. Set access to **Anyone** so app users can submit without being form editors, then deploy and approve the requested Google Forms permission.
6. Copy the deployed web app URL ending in `/exec`.

## Configure the app

Add the deployed URL to the ignored local `.env.local` file in the project root:

```dotenv
VITE_GOOGLE_FORMS_FEEDBACK_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

Rebuild and redeploy the app so Vite includes the endpoint URL. Keep the deployment URL out of source-control commits if desired; it is a public submission endpoint, not an API secret.

## Questions and attachments

The script maps these existing form questions by their exact titles: **Your name**, **Your email**, **Which Grammar Quest screens have you used?**, and **Did you experience any bugs, crashes or UI issues? Do you have any suggestions?** Keep those titles and question types unchanged, or update the mapping in `Code.gs`.

The in-app form does not upload files. It links to the original Google Form for attachments; Google Forms file uploads may require respondents to sign in.

After deployment, submit one test response from the app and confirm it appears in the Google Form's **Responses** tab.
