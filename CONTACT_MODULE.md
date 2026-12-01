# Contact module (`contactme`): guide for templates and the CMS

**From:** the server session (`nodejs_core_for_landingpage`)
**For:** template developers (the contact form on the website) and the client CMS (where the owner reads the requests)
**Date:** 2026-11-23
**Code:** `routes/modules/contactme/` (`router.js`, `controller.js`, `contactme_template.ejs`)

A website visitor fills in a contact form. The server then:

1. **emails** the website owner (the email of the client's user), listing every field the form sent
2. saves a **notification** for the owner (`Notification`, `clickAction: "contact_request"`), which the CMS shows
3. sends a **push** to the owner's logged-in apps (FCM)

Nothing else is stored: there is no "contact requests" collection and no list route. The notification is the record.

---

## 1. Always on

The module is in the database as `contact` (`Module.path`), and it is **always available**: every template supports it and every website can use it, with no setup, no trial and no `enable_module` (`TEMPLATE_MODULES.md`; the list is `ALWAYS_AVAILABLE_MODULE_PATHS` in `function/afterboot.js`). `window.TEMPLATE_MODULES` always contains `"contact"`.

The API name is different: the routes are under **`contactme`** (the router's `name`).

---

## 2. The route

`POST https://<api>/moduleapi/contactme/send_contact_request`

| | |
|---|---|
| Headers | `publickey: <site public key>`, `Content-Type: application/json` |
| Login | none: anyone on the website can send it |
| Body | the form's fields, as a flat JSON object (see below) |
| Success | `{ "success": true, "data": 1 }` |
| Wrong or missing public key | an error (`forbidden error`, code 403) |

`POST /moduleapi/contactme/` (no path) does the same thing.

### The body

The server has **no fixed fields**. Every key of the body is listed in the email and in the notification, in the order sent, as `key: value`. So name the keys the way the owner should read them:

```json
{
  "subject": "Hỏi giá thuê xe tháng",
  "Họ tên": "Nguyễn Văn A",
  "Số điện thoại": "0901234567",
  "Email": "a@example.com",
  "Nội dung": "Tôi muốn thuê 2 xe Vision trong 1 tháng."
}
```

| Key | Special meaning |
|---|---|
| `subject` | the email's subject. Left out: `co nguoi muon lien he voi ban`. It is **also** listed in the email body like any other key. |

Keep the body to plain text values:

- Values are printed as text (HTML in them is escaped, so it is safe). An object or array prints as `[object Object]`: flatten it first (`"Sản phẩm": "Vision, Lead"`).
- Send the public key in the **header**, not in the body. A key in the body is read too, but it is then listed in the email like a form field.
- Don't send empty or hidden technical fields (form ids, honeypots, tokens): they all show in the email.

### Example (website)

```js
async function sendContact(form) {
  const body = {
    subject: 'Liên hệ từ website',
    'Họ tên': form.name.value.trim(),
    'Số điện thoại': form.phone.value.trim(),
    'Email': form.email.value.trim(),
    'Nội dung': form.message.value.trim(),
  };
  const r = await fetch(API_URL + '/moduleapi/contactme/send_contact_request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', publickey: window.PUBLIC_KEY },
    body: JSON.stringify(body),
  }).then(res => res.json());
  if (r.success) showThanks(); else showError();
}
```

### What the template must check itself

The server checks **nothing** in the body: no required fields, no phone or email format, no length limit, no spam limit. The template should:

- require at least a name and a phone or email, and check their format
- disable the button while sending, so one click sends one request
- show a thank-you message on success, and an error otherwise

---

## 3. What the owner gets

### Email

- **To:** the email of the client's user (the website owner's account). If that account has no email, no email is sent; the notification below is still made.
- **Subject:** `subject` from the body, or `co nguoi muon lien he voi ban`.
- **Body:** "CONTACT ME FORM", then "1 người khách đã gửi contact form tới bạn." and one line per field: **key:** value.

The email is sent **first**. If sending it fails (mail server down), the request answers an error and no notification or push is made.

### Notification (CMS)

| Field | Value |
|---|---|
| `type` | `6` (`toSpecificClient`) |
| `clientId`, `toClient` | the website (client) |
| `toUser` | the owner's user |
| `title` | `Bạn có một yêu cầu liên hệ mới từ website <baseDomain>` |
| `content` | `Có một người muốn liên hệ với bạn, hãy kiểm tra email của bạn để biết thêm chi tiết.` |
| `text` | every field as ` key value`, one per line |
| `value` | the whole body as a JSON **string** |
| `clickAction` | `contact_request` |
| `isRead` | `false` |

In the CMS, recognize a contact request by `clickAction === "contact_request"`, and show its fields from `JSON.parse(notification.value)`:

```js
if (n.clickAction === 'contact_request') {
  let fields = {};
  try { fields = JSON.parse(n.value || '{}'); } catch (e) { }
  // render Object.entries(fields) as "key: value" rows; fields.subject is the subject
}
```

### Push

The owner's devices that are logged in (FCM tokens of the user) get a push with the notification's `title` and `content`, `clickAction: "contact_request"`, and `value` as its data.

---

## 4. Known limits

These are how the code works today, not choices a template can change:

| Limit | Effect |
|---|---|
| No checks on the body | empty or junk requests are sent as they come; the template must check (§2) |
| No spam limit | a bot can send many requests; there is no captcha or rate limit on the server |
| Every body key is listed | technical fields show in the email; flatten objects |
| No stored list | requests can only be found again as notifications, or in the owner's mailbox |
| Owner without email | no email, only the notification and push |
| Email first | a mail error loses the request (no notification) |
| Website without `baseDomain` | the notification title ends in `undefined` (the `userDomain` fallback in the code doesn't apply because of how the line is written) |
