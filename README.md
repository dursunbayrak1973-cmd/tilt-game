# OpenCart 4.1.0.3 Voltran Advertisement Module

Bu depo, OpenCart 4.1.0.3 için Google Ad Manager / SafeFrame tarzı reklam HTML kodlarını yerleşimlere ekleyebilen basit bir modül içerir.

## Özellikler

- OpenCart 4 uzantı dizin yapısı: `extension/voltran_advertisement`.
- Yönetim panelinden modül adı, isteğe bağlı başlık, reklam HTML kodu ve durum yönetimi.
- Katalog tarafında girilen reklam HTML kodunu olduğu gibi render eder.
- Türkçe ve İngilizce dil dosyaları.

## Kurulum

1. Bu repodaki `install.json` ve `upload/` klasörünü zip dosyasının köküne alın.
2. Zip dosyasını `voltran_advertisement.ocmod.zip` adıyla paketleyin.
3. OpenCart yönetim panelinde **Extensions > Installer** ekranından zip dosyasını yükleyin.
4. **Extensions > Extensions > Modules** listesinden **Voltran Advertisement** modülünü kurun.
5. Yeni bir modül örneği oluşturup reklam HTML kodunuzu girin.
6. **Design > Layouts** ekranından modülü istediğiniz konuma ekleyin.

## Örnek reklam kodu

```html
<div id="Advertisement_29fcfa59-8eef-4578-3a1b-2f6ca43952cb" style="pointer-events: auto;" class="sf-voltran-body voltran-body Advertisement" voltran-hydrated="true">
  <div id="/21797185156/Desktop-Masthead/Desktop-Masthead-Anasayfa-googleAdvertisement" style="margin: auto; text-align: center; width: 100%; height: 90px; display: block;">
    <iframe frameborder="0" src="https://example.com/container.html" title="Üçüncü taraf reklam içeriği" scrolling="no" width="0" height="90" style="border: 0; vertical-align: bottom; min-width: 100%;" aria-label="Reklam"></iframe>
  </div>
</div>
```

> Not: Reklam sağlayıcınızın verdiği kodu değiştirmeden kullanabilirsiniz. Güvenlik nedeniyle bu alan yalnızca yönetici yetkisine sahip kullanıcılar tarafından doldurulmalıdır.
