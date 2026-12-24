# Correos de la cuenta

Se copian en Supabase, en Authentication → Email Templates. `{{ .Token }}` es el código.

## Confirm sign up
Asunto: `Tu código de Go to Russia / Ваш код`
```html
<h2>Confirma tu correo</h2>
<p>Escribe este código en la web para activar tu cuenta: <strong>{{ .Token }}</strong></p>
<p>Si no creaste una cuenta, ignora este mensaje.</p>
<hr><p lang="ru">Введите этот код на сайте, чтобы активировать кабинет: <strong>{{ .Token }}</strong>. Если вы не регистрировались, не обращайте внимания на это письмо.</p>
```

## Magic link or OTP
Asunto: `Tu código para ingresar / Код для входа`
```html
<h2>Ingresa a tu cuenta</h2>
<p>Tu código es <strong>{{ .Token }}</strong>. No lo compartas: nunca te lo pediremos por teléfono ni por WhatsApp.</p>
<hr><p lang="ru">Ваш код для входа: <strong>{{ .Token }}</strong>. Никому его не сообщайте.</p>
```

## Reset password
Asunto: `Recupera tu contraseña / Восстановление пароля`
```html
<h2>Crea una contraseña nueva</h2>
<p>Escribe este código en la web: <strong>{{ .Token }}</strong></p>
<p>Si no lo pediste, ignora este mensaje: tu contraseña sigue igual.</p>
<hr><p lang="ru">Введите этот код на сайте, чтобы создать новый пароль: <strong>{{ .Token }}</strong>. Если вы этого не запрашивали, пароль останется прежним.</p>
```

## Change email address
Asunto: `Confirma el cambio de correo / Смена почты`
```html
<h2>Cambio de correo</h2>
<p>Para confirmar el cambio en tu cuenta de Go to Russia, escribe este código en la web: <strong>{{ .Token }}</strong></p>
<p>Si no lo pediste, no compartas el código y cambia tu contraseña.</p>
<hr><p lang="ru">Чтобы подтвердить смену почты, введите этот код на сайте: <strong>{{ .Token }}</strong>. Если вы этого не запрашивали, никому не сообщайте код и смените пароль.</p>
```
