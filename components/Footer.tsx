import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-100 text-gray-600 text-xs mt-12 py-6 px-4 border-t">
      <div className="container mx-auto text-center">
        <p className="font-semibold mb-2">Yasal Uyarı</p>
        <p className="max-w-3xl mx-auto">
          "Buzdolabı Şefi" tarafından sunulan tarifler sadece öneri niteliğindedir. 
          Kullandığınız malzemelerin tazeliği, son kullanma tarihi ve kalitesi tamamen sizin sorumluluğunuzdadır.
          Potansiyel gıda alerjileri veya özel diyet gereksinimleri konusunda dikkatli olunuz.
          Uygulama, sağlanan tariflerin sonuçlarından veya neden olabileceği herhangi bir durumdan sorumlu tutulamaz.
        </p>
        <p className="mt-4">
          &copy; {new Date().getFullYear()} Buzdolabı Şefi. Tüm hakları saklıdır.
        </p>
      </div>
    </footer>
  );
};
