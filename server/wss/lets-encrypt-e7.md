# 🛠️ Option A — Download via crt.sh

Visit the Let’s Encrypt E7 entry on crt.sh (certificate transparency database).  
Example link (look for the E7 record):

👉 https://crt.sh/?id=12396132900

On that page, you’ll see the details for the E7 intermediate.

Choose the PEM link to download the certificate in PEM format.

Save it as e7.pem.

Then build your chain:

```bash
cat cert.pem e7.pem > fullchain.pem
```

Now your fullchain.pem will contain your site cert plus the correct intermediate.

---

## 📌 Why the direct Let’s Encrypt URLs didn’t work

The Let’s Encrypt “Certificates” page lists intermediates and says there are PEM versions available, but doesn’t expose a fixed URL directly for E7 in the docs — you must use the linked tools like crt.sh to actually download them.

---

## 🧪 After you build it

Test it with OpenSSL:

```bash
openssl s_client -connect xxx.vanxxxx.nl:8080 -servername xxx.vanxxxx.nl
```

You should see:

```
Verify return code: 0 (ok)
```

If you still see verification failures, it often means the intermediate is in the wrong order or the wrong intermediate was used.

---

## 📍 Summary

Your certificate was signed by E7 (the intermediate CA).

Let’s Encrypt does not serve a static E7 PEM URL, so download it via crt.sh instead.

Concatenate your cert + E7 intermediate → fullchain.pem

Use fullchain.pem in your WebSocket server.
