import type { TemplateEntry } from '../types/project'

export const TEMPLATES: TemplateEntry[] = [
  {
    id: 'tpl-flow-basic',
    type: 'flowchart',
    title: 'Temel Flowchart',
    description: 'Karar akışı olan klasik bir akış şeması.',
    titleEn: 'Basic Flowchart',
    descriptionEn: 'A classic flowchart with a decision branch.',
    code: `flowchart TD
    A([Başla]) --> B{Giriş geçerli mi?}
    B -- Evet --> C[Kullanıcıyı oluştur]
    B -- Hayır --> D[Hata göster]
    D --> A
    C --> E([Bitir])`,
    codeEn: `flowchart TD
    A([Start]) --> B{Is the input valid?}
    B -- Yes --> C[Create the user]
    B -- No --> D[Show error]
    D --> A
    C --> E([Finish])`,
  },
  {
    id: 'tpl-flow-styled',
    type: 'flowchart',
    title: 'Stilli Flowchart',
    description: 'classDef ile renkli düğümler.',
    titleEn: 'Styled Flowchart',
    descriptionEn: 'Colorful nodes using classDef.',
    features: ['style'],
    code: `flowchart LR
    A[Talep]:::primary --> B[Doğrula]:::warn
    B --> C[Onayla]:::ok
    classDef primary fill:#3b82f6,stroke:#1d4ed8,color:#fff
    classDef warn fill:#f59e0b,stroke:#b45309,color:#fff
    classDef ok fill:#10b981,stroke:#047857,color:#fff`,
    codeEn: `flowchart LR
    A[Request]:::primary --> B[Validate]:::warn
    B --> C[Approve]:::ok
    classDef primary fill:#3b82f6,stroke:#1d4ed8,color:#fff
    classDef warn fill:#f59e0b,stroke:#b45309,color:#fff
    classDef ok fill:#10b981,stroke:#047857,color:#fff`,
  },
  {
    id: 'tpl-sequence',
    type: 'sequenceDiagram',
    title: 'Sekans Diyagramı',
    description: 'Servisler arası mesaj akışı.',
    titleEn: 'Sequence Diagram',
    descriptionEn: 'Message flow between services.',
    code: `sequenceDiagram
    actor U as Kullanıcı
    participant F as Frontend
    participant A as API
    participant DB as Veritabanı

    U->>F: Tıkla: Kaydet
    F->>A: POST /items
    A->>DB: INSERT
    DB-->>A: ok
    A-->>F: 201 Created
    F-->>U: Başarılı bildirimi`,
    codeEn: `sequenceDiagram
    actor U as User
    participant F as Frontend
    participant A as API
    participant DB as Database

    U->>F: Click: Save
    F->>A: POST /items
    A->>DB: INSERT
    DB-->>A: ok
    A-->>F: 201 Created
    F-->>U: Success notification`,
  },
  {
    id: 'tpl-class',
    type: 'classDiagram',
    title: 'Sınıf Diyagramı',
    description: 'Kalıtım ve ilişki örneği.',
    titleEn: 'Class Diagram',
    descriptionEn: 'Inheritance and relations example.',
    code: `classDiagram
    class Animal {
      +String name
      +int age
      +makeSound() String
    }
    class Dog {
      +fetch()
    }
    class Cat {
      +purr()
    }
    Animal <|-- Dog
    Animal <|-- Cat`,
  },
  {
    id: 'tpl-state',
    type: 'stateDiagram',
    title: 'Durum Diyagramı',
    description: 'Sipariş yaşam döngüsü.',
    titleEn: 'State Diagram',
    descriptionEn: 'Order lifecycle.',
    code: `stateDiagram-v2
    state "Beklemede" as A
    state "Onaylandı" as B
    state "İptal" as C
    state "Kargoda" as D
    state "Teslim Edildi" as E

    [*] --> A
    A --> B : ödeme alındı
    A --> C : iptal talebi
    B --> D
    D --> E
    E --> [*]
    C --> [*]`,
    codeEn: `stateDiagram-v2
    state "Pending" as A
    state "Approved" as B
    state "Cancelled" as C
    state "Shipped" as D
    state "Delivered" as E

    [*] --> A
    A --> B : payment received
    A --> C : cancellation request
    B --> D
    D --> E
    E --> [*]
    C --> [*]`,
  },
  {
    id: 'tpl-er',
    type: 'erDiagram',
    title: 'Varlık-İlişki',
    description: 'Veritabanı şeması örneği.',
    titleEn: 'Entity Relationship',
    descriptionEn: 'Database schema example.',
    code: `erDiagram
    USER ||--o{ ORDER : "verir"
    ORDER ||--|{ LINE_ITEM : "içerir"
    PRODUCT ||--o{ LINE_ITEM : "yer alır"

    USER {
      bigint id PK
      string email
    }
    ORDER {
      bigint id PK
      bigint user_id FK
      date created_at
    }
    PRODUCT {
      bigint id PK
      string name
      decimal price
    }`,
    codeEn: `erDiagram
    USER ||--o{ ORDER : "places"
    ORDER ||--|{ LINE_ITEM : "contains"
    PRODUCT ||--o{ LINE_ITEM : "appears in"

    USER {
      bigint id PK
      string email
    }
    ORDER {
      bigint id PK
      bigint user_id FK
      date created_at
    }
    PRODUCT {
      bigint id PK
      string name
      decimal price
    }`,
  },
  {
    id: 'tpl-gantt',
    type: 'gantt',
    title: 'Gantt Şeması',
    description: 'Proje zaman çizelgesi.',
    titleEn: 'Gantt Chart',
    descriptionEn: 'Project timeline.',
    code: `gantt
    title Yayın Takvimi
    dateFormat YYYY-MM-DD
    axisFormat %d.%m

    section Tasarım
    Wireframe       :a1, 2027-01-04, 5d
    UI              :after a1, 7d

    section Geliştirme
    Backend API     :2027-01-11, 10d
    Frontend        :2027-01-15, 12d

    section Yayın
    Test            :2027-01-28, 5d
    Yayına alma     :milestone, 2027-02-05, 0d`,
    codeEn: `gantt
    title Release Schedule
    dateFormat YYYY-MM-DD
    axisFormat %d.%m

    section Design
    Wireframe       :a1, 2027-01-04, 5d
    UI              :after a1, 7d

    section Development
    Backend API     :2027-01-11, 10d
    Frontend        :2027-01-15, 12d

    section Release
    Testing         :2027-01-28, 5d
    Go live         :milestone, 2027-02-05, 0d`,
  },
  {
    id: 'tpl-pie',
    type: 'pie',
    title: 'Pasta Grafiği',
    description: 'Dağılım örneği.',
    titleEn: 'Pie Chart',
    descriptionEn: 'Distribution example.',
    code: `pie showData
    title Kullanım oranları
    "Masaüstü" : 55
    "Mobil" : 35
    "Tablet" : 10`,
    codeEn: `pie showData
    title Usage share
    "Desktop" : 55
    "Mobile" : 35
    "Tablet" : 10`,
  },
  {
    id: 'tpl-journey',
    type: 'user-journey',
    title: 'Kullanıcı Yolculuğu',
    description: 'Deneyim haritası.',
    titleEn: 'User Journey',
    descriptionEn: 'Experience map.',
    code: `journey
    title Alışveriş deneyimi
    section Keşif
      Arama yap: 5: Kullanıcı
      Ürünü incele: 4: Kullanıcı
    section Satın alma
      Sepete ekle: 5: Kullanıcı
      Ödeme yap: 3: Kullanıcı, Sistem
    section Sonrası
      Kargo takibi: 4: Kullanıcı`,
    codeEn: `journey
    title Shopping experience
    section Discovery
      Search: 5: User
      Inspect the product: 4: User
    section Purchase
      Add to cart: 5: User
      Pay: 3: User, System
    section Afterwards
      Track the shipment: 4: User`,
  },
  {
    id: 'tpl-git',
    type: 'gitGraph',
    title: 'Git Graph',
    description: 'Dal yapısı örneği.',
    titleEn: 'Git Graph',
    descriptionEn: 'Branching structure example.',
    code: `gitGraph
    commit
    commit
    branch develop
    checkout develop
    commit
    branch feature_login
    checkout feature_login
    commit
    commit
    checkout develop
    merge feature_login
    checkout main
    merge develop
    commit`,
  },
  {
    id: 'tpl-mindmap',
    type: 'mindmap',
    title: 'Zihin Haritası',
    description: 'Kavramsal ağaç.',
    titleEn: 'Mindmap',
    descriptionEn: 'Conceptual tree.',
    code: `mindmap
  root((Proje))
    Tasarım
      UI
      UX
    Geliştirme
      Frontend
      Backend
    Operasyon
      CI/CD
      İzleme`,
    codeEn: `mindmap
  root((Project))
    Design
      UI
      UX
    Development
      Frontend
      Backend
    Operations
      CI/CD
      Monitoring`,
  },

  {
    id: 'tpl-flow-auth',
    type: 'flowchart',
    title: 'Giriş / Kayıt Akışı',
    description: 'Kimlik doğrulama akışı: başarı ve hata dalları.',
    titleEn: 'Sign-in / Sign-up Flow',
    descriptionEn: 'Authentication flow with success and error branches.',
    code: `flowchart TD
    A([Uygulamayı aç]) --> B{Oturum açık?}
    B -- Evet --> Z([Ana ekrana git])
    B -- Hayır --> C[Giriş ekranı]
    C --> D{Kayıtlı mı?}
    D -- Evet --> E[Email + şifre]
    D -- Hayır --> F[Kayıt formu]
    F --> G[Email doğrula]
    G --> E
    E --> H{Bilgiler doğru?}
    H -- Evet --> I[Token oluştur]
    H -- Hayır --> J[Hata göster]
    J --> E
    I --> Z`,
    codeEn: `flowchart TD
    A([Open the app]) --> B{Signed in?}
    B -- Yes --> Z([Go to home screen])
    B -- No --> C[Sign-in screen]
    C --> D{Registered?}
    D -- Yes --> E[Email + password]
    D -- No --> F[Sign-up form]
    F --> G[Verify email]
    G --> E
    E --> H{Credentials correct?}
    H -- Yes --> I[Create token]
    H -- No --> J[Show error]
    J --> E
    I --> Z`,
  },
  {
    id: 'tpl-flow-cicd',
    type: 'flowchart',
    title: 'CI/CD Pipeline',
    description: 'Derleme, test, staging ve canlıya alma akışı.',
    titleEn: 'CI/CD Pipeline',
    descriptionEn: 'Build, test, staging and rollout flow.',
    code: `flowchart LR
    A[Commit push] --> B[Kod derle]
    B --> C[Birim test]
    C --> D{Test geçti?}
    D -- Hayır --> E[Geliştiriciyi bilgilendir]
    D -- Evet --> F[İmaj oluştur]
    F --> G[Staging deploy]
    G --> H[Uçtan uca test]
    H --> I{Onay?}
    I -- Evet --> J[Prod deploy]
    I -- Hayır --> E
    J --> K([Canlıda izle])`,
    codeEn: `flowchart LR
    A[Push commit] --> B[Build code]
    B --> C[Unit tests]
    C --> D{Tests passed?}
    D -- No --> E[Notify the developer]
    D -- Yes --> F[Build image]
    F --> G[Deploy to staging]
    G --> H[End-to-end tests]
    H --> I{Approved?}
    I -- Yes --> J[Deploy to prod]
    I -- No --> E
    J --> K([Monitor in production])`,
  },
  {
    id: 'tpl-sequence-oauth',
    type: 'sequenceDiagram',
    title: 'OAuth2 Giriş Akışı',
    description: 'Yetkilendirme koduyla çok aktörlü OAuth akışı.',
    titleEn: 'OAuth2 Sign-in Flow',
    descriptionEn: 'Multi-party OAuth flow with authorization code.',
    code: `sequenceDiagram
    actor U as Kullanıcı
    participant App as Uygulama
    participant Auth as Yetki Sunucusu
    participant API as Kaynak API

    U->>App: Korumalı kaynağa eriş
    App->>U: Yetki sayfasına yönlendir
    U->>Auth: Kimlik bilgileriyle giriş
    Auth->>U: Onay ekranı
    U->>Auth: Yetkileri onayla
    Auth-->>App: Yetkilendirme kodu
    App->>Auth: Kod + gizli anahtar
    Auth-->>App: Access token
    App->>API: İstek + Bearer token
    API-->>App: Kaynak verisi
    App-->>U: İstenen içerik`,
    codeEn: `sequenceDiagram
    actor U as User
    participant App as App
    participant Auth as Authorization Server
    participant API as Resource API

    U->>App: Access a protected resource
    App->>U: Redirect to the authorization page
    U->>Auth: Sign in with credentials
    Auth->>U: Consent screen
    U->>Auth: Approve permissions
    Auth-->>App: Authorization code
    App->>Auth: Code + client secret
    Auth-->>App: Access token
    App->>API: Request + Bearer token
    API-->>App: Resource data
    App-->>U: Requested content`,
  },
  {
    id: 'tpl-state-bug',
    type: 'stateDiagram',
    title: 'Bug Yaşam Döngüsü',
    description: 'Hata bildiriminden kapatmaya durum geçişleri.',
    titleEn: 'Bug Lifecycle',
    descriptionEn: 'State transitions from report to close.',
    code: `stateDiagram-v2
    state "Yeni" as Y
    state "Atanmış" as A
    state "Açık" as O
    state "Çözümlendi" as R
    state "Kapatıldı" as C
    state "Yeniden açıldı" as W

    [*] --> Y : raporlandı
    Y --> A : geliştirici atandı
    A --> O : çalışma başladı
    O --> R : düzeltme yapıldı
    R --> C : doğrulandı
    C --> [*]
    C --> W : tekrar oluştu
    W --> A : yeniden atandı`,
    codeEn: `stateDiagram-v2
    state "New" as Y
    state "Assigned" as A
    state "Open" as O
    state "Resolved" as R
    state "Closed" as C
    state "Reopened" as W

    [*] --> Y : reported
    Y --> A : developer assigned
    A --> O : work started
    O --> R : fix applied
    R --> C : verified
    C --> [*]
    C --> W : happened again
    W --> A : reassigned`,
  },
  {
    id: 'tpl-class-observer',
    type: 'classDiagram',
    title: 'Observer Tasarım Deseni',
    description: 'Gözlemci deseni: interface, realizasyon ve agregasyon.',
    titleEn: 'Observer Design Pattern',
    descriptionEn: 'Observer pattern: interface, realization and aggregation.',
    code: `classDiagram
    class Subject {
      -List~Observer~ observers
      +attach(o Observer)
      +detach(o Observer)
      +notify()
    }
    class Observer {
      <<interface>>
      +update()
    }
    class ConcreteSubject {
      +getState() State
    }
    class ConcreteObserver {
      -State state
      +update()
    }

    Subject o-- Observer
    ConcreteSubject --|> Subject
    ConcreteObserver --|> Observer
    Subject ..> ConcreteObserver : bildirir`,
    codeEn: `classDiagram
    class Subject {
      -List~Observer~ observers
      +attach(o Observer)
      +detach(o Observer)
      +notify()
    }
    class Observer {
      <<interface>>
      +update()
    }
    class ConcreteSubject {
      +getState() State
    }
    class ConcreteObserver {
      -State state
      +update()
    }

    Subject o-- Observer
    ConcreteSubject --|> Subject
    ConcreteObserver --|> Observer
    Subject ..> ConcreteObserver : notifies`,
  },
  {
    id: 'tpl-er-blog',
    type: 'erDiagram',
    title: 'Blog / CMS Şeması',
    description: 'Kullanıcı, yazı, yorum ve etiket ilişkileri.',
    titleEn: 'Blog / CMS Schema',
    descriptionEn: 'User, post, comment and tag relations.',
    code: `erDiagram
    USER ||--o{ POST : "yazar"
    POST ||--|{ COMMENT : "sahip"
    POST }o--o{ TAG : "etiketli"
    USER ||--o{ COMMENT : "yorumlar"

    USER {
      bigint id PK
      string username
      string email
    }
    POST {
      bigint id PK
      bigint author_id FK
      string title
      text body
      timestamp published_at
    }
    COMMENT {
      bigint id PK
      bigint post_id FK
      bigint user_id FK
      text content
    }
    TAG {
      bigint id PK
      string name
    }`,
    codeEn: `erDiagram
    USER ||--o{ POST : "writes"
    POST ||--|{ COMMENT : "has"
    POST }o--o{ TAG : "tagged with"
    USER ||--o{ COMMENT : "comments"

    USER {
      bigint id PK
      string username
      string email
    }
    POST {
      bigint id PK
      bigint author_id FK
      string title
      text body
      timestamp published_at
    }
    COMMENT {
      bigint id PK
      bigint post_id FK
      bigint user_id FK
      text content
    }
    TAG {
      bigint id PK
      string name
    }`,
  },

  {
    id: 'tpl-timeline',
    type: 'timeline',
    title: 'Ürün Yol Haritası',
    description: 'Çeyrek bazlı kilometre taşları ve hedefler.',
    titleEn: 'Product Roadmap',
    descriptionEn: 'Quarterly milestones and goals.',
    code: `timeline
    title Ürün Yol Haritası 2027
    section Q1
        MVP yayını
        Beta davetiyeleri
    section Q2
        Açık beta
        Mobil uygulama
    section Q3
        Genel kullanım
        API genel erişim
    section Q4
        Kurumsal özellikler
        Yıllık değerlendirme`,
    codeEn: `timeline
    title Product Roadmap 2027
    section Q1
        MVP release
        Beta invitations
    section Q2
        Open beta
        Mobile app
    section Q3
        General availability
        Public API access
    section Q4
        Enterprise features
        Annual review`,
  },
  {
    id: 'tpl-quadrant',
    type: 'quadrant',
    title: 'Öncelik Matrisi',
    description: 'Efor ve etki ekseninde görev dağılımı.',
    titleEn: 'Priority Matrix',
    descriptionEn: 'Task distribution by effort and impact.',
    code: `quadrantChart
    title Görev Öncelik Matrisi
    x-axis Düşük Efor --> Yüksek Efor
    y-axis Düşük Etki --> Yüksek Etki
    quadrant-1 Stratejik Projeler
    quadrant-2 Hızlı Kazançlar
    quadrant-3 Arada Yapılacaklar
    quadrant-4 Karşılıksız İşler
    "Bug düzeltme": [0.2, 0.8]
    "Yeni temel özellik": [0.8, 0.9]
    "Dokümantasyon": [0.3, 0.3]
    "Refactoring": [0.7, 0.4]`,
    codeEn: `quadrantChart
    title Task Priority Matrix
    x-axis Low Effort --> High Effort
    y-axis Low Impact --> High Impact
    quadrant-1 Strategic Projects
    quadrant-2 Quick Wins
    quadrant-3 Fill-ins
    quadrant-4 Thankless tasks
    "Bug fix": [0.2, 0.8]
    "New core feature": [0.8, 0.9]
    "Documentation": [0.3, 0.3]
    "Refactoring": [0.7, 0.4]`,
  },
  {
    id: 'tpl-requirement',
    type: 'requirement',
    title: 'Gereksinim Diyagramı',
    description: 'Sistem gereksinimleri ve doğrulama ilişkileri.',
    titleEn: 'Requirement Diagram',
    descriptionEn: 'System requirements and verification relations.',
    code: `requirementDiagram
    requirement giris {
      id: 1
      text: Sistem giriş yapmış kullanıcıyı korumalı alana eriştirmeli
      risk: high
      verifymethod: test
    }
    functionalRequirement kimlik_dogrulama {
      id: 2
      text: Email ve şifre ile kimlik doğrulama yapılmalı
      risk: medium
      verifymethod: inspection
    }
    performanceRequirement yanit_suresi {
      id: 3
      text: Giriş işlemi 500 ms içinde tamamlanmalı
      risk: medium
      verifymethod: demonstration
    }
    element "Mobil Uygulama" {
      type: client
    }
    element "Auth Servisi" {
      type: service
    }
    giris - contains -> kimlik_dogrulama
    giris - contains -> yanit_suresi
    "Mobil Uygulama" - satisfies -> giris
    "Auth Servisi" - verifies -> kimlik_dogrulama`,
    codeEn: `requirementDiagram
    requirement login {
      id: 1
      text: "The system must give a signed-in user access to the protected area"
      risk: high
      verifymethod: test
    }
    functionalRequirement authentication {
      id: 2
      text: "Authentication must work with email and password"
      risk: medium
      verifymethod: inspection
    }
    performanceRequirement response_time {
      id: 3
      text: "Sign-in must complete within 500 ms"
      risk: medium
      verifymethod: demonstration
    }
    element "Mobile App" {
      type: client
    }
    element "Auth Service" {
      type: service
    }
    login - contains -> authentication
    login - contains -> response_time
    "Mobile App" - satisfies -> login
    "Auth Service" - verifies -> authentication`,
  },
  {
    id: 'tpl-architecture',
    type: 'architecture',
    title: 'Mikroservis Mimarisi',
    description: 'Ön yüz, API, önbellek ve veritabanı bileşenleri.',
    titleEn: 'Microservice Architecture',
    descriptionEn: 'Frontend, API, cache and database components.',
    code: `architecture-beta
    group frontend(cloud)[Frontend]
    group backend(cloud)[Backend]
    service db(database)[Database] in backend
    service cache(server)[Cache] in backend
    service api(server)[API Gateway] in backend
    service web(internet)[Web App] in frontend

    web:R --> L:api
    api:T --> B:cache
    api:R --> L:db`,
  },
  {
    id: 'tpl-xychart',
    type: 'xychart',
    title: 'Aylık Aktif Kullanıcı',
    description: 'Sütun grafikle aylık büyüme trendi.',
    titleEn: 'Monthly Active Users',
    descriptionEn: 'Monthly growth trend as a bar chart.',
    code: `xychart-beta
    title "Aylık Aktif Kullanıcılar (bin)"
    x-axis ["Oca", "Şub", "Mar", "Nis", "May", "Haz"]
    y-axis "Kullanıcı" 0 --> 100
    bar [12, 18, 25, 34, 48, 67]`,
    codeEn: `xychart-beta
    title "Monthly Active Users (thousands)"
    x-axis ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
    y-axis "Users" 0 --> 100
    bar [12, 18, 25, 34, 48, 67]`,
  },
  {
    id: 'tpl-block',
    type: 'block',
    title: 'Sistem Bileşenleri',
    description: 'İstemci, API, önbellek ve işçi blok diyagramı.',
    titleEn: 'System Components',
    descriptionEn: 'Client, API, cache and worker block diagram.',
    code: `block-beta
    client["İstemci"]
    api["API Katmanı"]
    auth["Auth Servisi"]
    cache[("Önbellek")]
    db[("Veritabanı")]
    worker["Arka Plan İşçi"]

    client --> api
    api --> auth
    api --> cache
    cache --> db
    api --> worker
    worker --> db`,
    codeEn: `block-beta
    client["Client"]
    api["API Layer"]
    auth["Auth Service"]
    cache[("Cache")]
    db[("Database")]
    worker["Background Worker"]

    client --> api
    api --> auth
    api --> cache
    cache --> db
    api --> worker
    worker --> db`,
  },
  {
    id: 'tpl-kanban',
    type: 'kanban',
    title: 'Sprint Panosu',
    description: 'Kanban: backlog, yapılacak, devam, inceleme ve tamamlandı.',
    titleEn: 'Sprint Board',
    descriptionEn: 'Kanban: backlog, to-do, doing, review and done.',
    code: `kanban
    backlog[Backlog]
        tasarim[Tasarım güncellemesi]@{ assigned: 'Ayşe' }
        api[API dokümantasyonu]@{ assigned: 'Mustafa', ticket: 'DOC-12' }
    todo[Yapılacak]
        giris[Giriş düzeltmesi]@{ assigned: 'Ali', priority: 'High' }
    doing[Devam Ediyor]
        odeme[Ödeme modülü]@{ assigned: 'Zeynep', priority: 'Very High' }
    review[İnceleme]
        profil[Profil sayfası]@{ assigned: 'Burak' }
    done[Tamamlandı]
        gecis[Veri geçişi]@{ assigned: 'Can', priority: 'Low' }`,
    codeEn: `kanban
    backlog[Backlog]
        design[Design update]@{ assigned: 'Alice' }
        api[API documentation]@{ assigned: 'Mark', ticket: 'DOC-12' }
    todo[To do]
        login[Login fix]@{ assigned: 'Adam', priority: 'High' }
    doing[In progress]
        payment[Payment module]@{ assigned: 'Zoe', priority: 'Very High' }
    review[Review]
        profile[Profile page]@{ assigned: 'Ben' }
    done[Done]
        migration[Data migration]@{ assigned: 'Sam', priority: 'Low' }`,
  },
  {
    id: 'tpl-flow-leave',
    type: 'flowchart',
    title: 'İzin Talebi Onayı',
    description: 'İzin talebinin kontrol, onay ve bildirim adımları.',
    titleEn: 'Leave Request Approval',
    descriptionEn: 'Check, approval and notification steps of a leave request.',
    code: `flowchart TD
    A([Çalışan izin talep eder]) --> B{Yıllık izin hakkı yeterli mi?}
    B -- Hayır --> C[Talep reddedilir]
    B -- Evet --> D{Yönetici onayı}
    D -- Onay --> E[İK sisteme işler]
    D -- Red --> C
    E --> F([Çalışana bildirim gider])
    C --> F`,
    codeEn: `flowchart TD
    A([Employee requests leave]) --> B{Enough annual leave balance?}
    B -- No --> C[Request is rejected]
    B -- Yes --> D{Manager approval}
    D -- Approve --> E[HR records it in the system]
    D -- Reject --> C
    E --> F([Employee is notified])
    C --> F`,
  },
  {
    id: 'tpl-flow-onboarding',
    type: 'flowchart',
    title: 'Çalışan Karşılama Süreci',
    description: 'Yeni çalışanın karşılanması: İK, BT ve ekip arasında paylaşılan görevler.',
    titleEn: 'Employee Onboarding',
    descriptionEn: 'Welcoming a new hire: tasks shared between HR, IT and the team.',
    code: `flowchart LR
    subgraph IK["İK"]
        A[Sözleşme imzalanır] --> B[Hesaplar açılır]
    end
    subgraph BT["Bilgi Teknolojileri"]
        C[Laptop hazırlanır] --> D[Erişimler tanımlanır]
    end
    subgraph EK["Ekip"]
        E[Hoş geldin toplantısı] --> F[İlk hafta görevleri]
    end
    B --> C
    D --> E`,
    codeEn: `flowchart LR
    subgraph HR["HR"]
        A[Contract is signed] --> B[Accounts are created]
    end
    subgraph IT["Information Technology"]
        C[Laptop is prepared] --> D[Access is granted]
    end
    subgraph TEAM["Team"]
        E[Welcome meeting] --> F[First-week tasks]
    end
    B --> C
    D --> E`,
  },
  {
    id: 'tpl-flow-incident',
    type: 'flowchart',
    title: 'Olay Müdahale Akışı',
    description: 'Bir kesinti alarmından olay sonrası incelemeye kadar müdahale adımları.',
    titleEn: 'Incident Response',
    descriptionEn: 'Response steps from an outage alarm to the post-incident review.',
    code: `flowchart TD
    A([Alarm tetiklenir]) --> B[Nöbetçi mühendis inceler]
    B --> C{Gerçek bir kesinti mi?}
    C -- Hayır --> D[Alarmı kapat ve eşiği ayarla]
    C -- Evet --> E[Olay kanalı açılır]
    E --> F[Etki ve öncelik belirlenir]
    F --> G[Geçici çözüm uygulanır]
    G --> H{Servis düzeldi mi?}
    H -- Hayır --> F
    H -- Evet --> I[Olay sonrası inceleme planlanır]
    D --> J([Bitti])
    I --> J`,
    codeEn: `flowchart TD
    A([Alert fires]) --> B[On-call engineer investigates]
    B --> C{Is it a real outage?}
    C -- No --> D[Close the alert and tune the threshold]
    C -- Yes --> E[Open an incident channel]
    E --> F[Determine impact and priority]
    F --> G[Apply a temporary fix]
    G --> H{Is the service back?}
    H -- No --> F
    H -- Yes --> I[Schedule a post-incident review]
    D --> J([Done])
    I --> J`,
  },
  {
    id: 'tpl-sequence-checkout',
    type: 'sequenceDiagram',
    title: 'Online Ödeme Akışı',
    description: 'Müşteri, mağaza, ödeme sağlayıcı ve banka arasındaki adımlar; başarılı ve başarısız yol.',
    titleEn: 'Online Checkout Flow',
    descriptionEn: 'Steps between customer, shop, payment provider and bank, including the failure path.',
    code: `sequenceDiagram
    actor M as Müşteri
    participant S as Mağaza
    participant P as Ödeme Sağlayıcı
    participant B as Banka
    M->>S: Sepeti onayla
    S->>P: Ödeme oturumu başlat
    P-->>M: Ödeme formu
    M->>P: Kart bilgilerini gir
    P->>B: Provizyon iste
    alt Yeterli bakiye
        B-->>P: Onaylandı
        P-->>S: Ödeme başarılı
        S-->>M: Sipariş onayı
    else Yetersiz bakiye
        B-->>P: Reddedildi
        P-->>M: Ödeme başarısız
    end`,
    codeEn: `sequenceDiagram
    actor C as Customer
    participant S as Shop
    participant P as Payment Provider
    participant B as Bank
    C->>S: Confirm the cart
    S->>P: Start a payment session
    P-->>C: Payment form
    C->>P: Enter card details
    P->>B: Request authorization
    alt Sufficient funds
        B-->>P: Approved
        P-->>S: Payment succeeded
        S-->>C: Order confirmation
    else Insufficient funds
        B-->>P: Declined
        P-->>C: Payment failed
    end`,
  },
  {
    id: 'tpl-sequence-api',
    type: 'sequenceDiagram',
    title: 'API İsteği ve Önbellek',
    description: 'Bir API isteğinin önbellek ve veritabanıyla nasıl yanıtlandığı.',
    titleEn: 'API Request with Cache',
    descriptionEn: 'How an API request is answered using a cache and a database.',
    code: `sequenceDiagram
    participant C as İstemci
    participant A as API
    participant R as Önbellek
    participant D as Veritabanı
    C->>A: GET /urunler/42
    A->>R: Önbellekte ara
    alt Önbellekte var
        R-->>A: Kayıt
    else Önbellekte yok
        R-->>A: Bulunamadı
        A->>D: Kaydı sorgula
        D-->>A: Kayıt
        A->>R: Önbelleğe yaz
    end
    A-->>C: 200 OK`,
    codeEn: `sequenceDiagram
    participant C as Client
    participant A as API
    participant R as Cache
    participant D as Database
    C->>A: GET /products/42
    A->>R: Look up in cache
    alt Cache hit
        R-->>A: Record
    else Cache miss
        R-->>A: Not found
        A->>D: Query the record
        D-->>A: Record
        A->>R: Write to cache
    end
    A-->>C: 200 OK`,
  },
  {
    id: 'tpl-class-shop',
    type: 'classDiagram',
    title: 'E-ticaret Modeli',
    description: 'Müşteri, sipariş ve ürün sınıfları ile aralarındaki ilişkiler.',
    titleEn: 'E-commerce Model',
    descriptionEn: 'Customer, order and product classes and how they relate.',
    code: `classDiagram
    class Musteri {
        +String ad
        +String eposta
        +siparisVer()
    }
    class Siparis {
        +Date tarih
        +Decimal toplam
        +iptalEt()
    }
    class Urun {
        +String ad
        +Decimal fiyat
    }
    Musteri "1" --> "*" Siparis : verir
    Siparis "*" --> "*" Urun : içerir`,
    codeEn: `classDiagram
    class Customer {
        +String name
        +String email
        +placeOrder()
    }
    class Order {
        +Date date
        +Decimal total
        +cancel()
    }
    class Product {
        +String name
        +Decimal price
    }
    Customer "1" --> "*" Order : places
    Order "*" --> "*" Product : contains`,
  },
  {
    id: 'tpl-state-order',
    type: 'stateDiagram',
    title: 'Sipariş Durumları',
    description: 'Bir siparişin beklemeden teslimata ya da iptale uzanan durumları.',
    titleEn: 'Order States',
    descriptionEn: 'The states of an order, from pending to delivery or cancellation.',
    code: `stateDiagram-v2
    [*] --> Beklemede
    Beklemede --> Hazirlaniyor: Ödeme alındı
    Hazirlaniyor --> Kargoda: Kargoya verildi
    Kargoda --> TeslimEdildi: Teslim alındı
    Beklemede --> IptalEdildi: Müşteri vazgeçti
    Hazirlaniyor --> IptalEdildi: Stok yok
    TeslimEdildi --> [*]
    IptalEdildi --> [*]`,
    codeEn: `stateDiagram-v2
    [*] --> Pending
    Pending --> Preparing: Payment received
    Preparing --> Shipped: Handed to the carrier
    Shipped --> Delivered: Received
    Pending --> Cancelled: Customer changed their mind
    Preparing --> Cancelled: Out of stock
    Delivered --> [*]
    Cancelled --> [*]`,
  },
  {
    id: 'tpl-er-shop',
    type: 'erDiagram',
    title: 'Sipariş Veritabanı',
    description: 'Müşteri, sipariş ve ürün tablolarının anahtarlarıyla birlikte veritabanı şeması.',
    titleEn: 'Order Database',
    descriptionEn: 'A database schema for customers, orders and products, with keys.',
    code: `erDiagram
    MUSTERI ||--o{ SIPARIS : verir
    SIPARIS ||--|{ SIPARIS_KALEMI : icerir
    URUN ||--o{ SIPARIS_KALEMI : "satırda yer alır"
    MUSTERI {
        int id PK
        string ad
        string eposta UK
    }
    SIPARIS {
        int id PK
        int musteri_id FK
        date tarih
    }
    SIPARIS_KALEMI {
        int siparis_id FK
        int urun_id FK
        int adet
    }
    URUN {
        int id PK
        string ad
        decimal fiyat
    }`,
    codeEn: `erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : "appears in"
    CUSTOMER {
        int id PK
        string name
        string email UK
    }
    ORDER {
        int id PK
        int customer_id FK
        date order_date
    }
    ORDER_ITEM {
        int order_id FK
        int product_id FK
        int quantity
    }
    PRODUCT {
        int id PK
        string name
        decimal price
    }`,
  },
  {
    id: 'tpl-gantt-launch',
    type: 'gantt',
    title: 'Ürün Lansman Planı',
    description: 'Hazırlıktan lansmana üç aşamalı bir ürün takvimi.',
    titleEn: 'Product Launch Plan',
    descriptionEn: 'A three-phase product schedule, from preparation to launch.',
    code: `gantt
    title Ürün Lansman Planı
    dateFormat YYYY-MM-DD
    axisFormat %d.%m

    section Hazırlık
    Pazar araştırması :done, a1, 2027-01-04, 10d
    Tasarım           :active, a2, after a1, 14d

    section Geliştirme
    Backend           :b1, after a2, 20d
    Arayüz            :b2, after a2, 20d

    section Yayın
    Test              :c1, after b1, 7d
    Lansman           :milestone, m1, after c1, 0d`,
    codeEn: `gantt
    title Product Launch Plan
    dateFormat YYYY-MM-DD
    axisFormat %d.%m

    section Preparation
    Market research :done, a1, 2027-01-04, 10d
    Design          :active, a2, after a1, 14d

    section Development
    Backend         :b1, after a2, 20d
    Frontend        :b2, after a2, 20d

    section Release
    Testing         :c1, after b1, 7d
    Launch          :milestone, m1, after c1, 0d`,
  },
  {
    id: 'tpl-pie-budget',
    type: 'pie',
    title: 'Bütçe Dağılımı',
    description: 'Aylık bütçenin kalemlere göre dağılımı.',
    titleEn: 'Budget Breakdown',
    descriptionEn: 'How a monthly budget splits across categories.',
    code: `pie showData title Aylık bütçe dağılımı
    "Kira" : 35
    "Gıda" : 20
    "Ulaşım" : 10
    "Eğlence" : 10
    "Tasarruf" : 25`,
    codeEn: `pie showData title Monthly budget breakdown
    "Rent" : 35
    "Food" : 20
    "Transport" : 10
    "Entertainment" : 10
    "Savings" : 25`,
  },
  {
    id: 'tpl-journey-support',
    type: 'user-journey',
    title: 'Destek Deneyimi',
    description: 'Bir müşterinin destek talebi açıp çözüm alana kadar yaşadığı deneyim.',
    titleEn: 'Support Experience',
    descriptionEn: 'What a customer goes through from opening a support request to getting it solved.',
    code: `journey
    title Destek talebi deneyimi
    section Talep
      Sorunu fark et: 2: Müşteri
      Destek formunu doldur: 3: Müşteri
    section Çözüm
      Otomatik yanıt al: 3: Müşteri
      Temsilciyle yazış: 4: Müşteri, Temsilci
      Sorun çözülür: 5: Müşteri, Temsilci
    section Sonrası
      Memnuniyet anketi: 4: Müşteri`,
    codeEn: `journey
    title Support request experience
    section Request
      Notice the problem: 2: Customer
      Fill in the support form: 3: Customer
    section Resolution
      Get an automatic reply: 3: Customer
      Chat with an agent: 4: Customer, Agent
      Problem is solved: 5: Customer, Agent
    section Afterwards
      Satisfaction survey: 4: Customer`,
  },
  {
    id: 'tpl-git-flow',
    type: 'gitGraph',
    title: 'Git Flow Dal Stratejisi',
    description: 'develop, feature ve release dallarıyla klasik bir sürüm stratejisi.',
    titleEn: 'Git Flow Branching',
    descriptionEn: 'A classic release strategy with develop, feature and release branches.',
    code: `gitGraph
    commit id: "ilk_surum"
    branch develop
    checkout develop
    commit
    branch feature_giris
    checkout feature_giris
    commit
    commit
    checkout develop
    merge feature_giris
    branch release_1
    checkout release_1
    commit id: "hata_duzeltme"
    checkout main
    merge release_1 tag: "v1.1"
    checkout develop
    merge release_1`,
    codeEn: `gitGraph
    commit id: "first_release"
    branch develop
    checkout develop
    commit
    branch feature_login
    checkout feature_login
    commit
    commit
    checkout develop
    merge feature_login
    branch release_1
    checkout release_1
    commit id: "bug_fix"
    checkout main
    merge release_1 tag: "v1.1"
    checkout develop
    merge release_1`,
  },
  {
    id: 'tpl-mindmap-plan',
    type: 'mindmap',
    title: 'Ürün Planlama Haritası',
    description: 'Yeni bir ürün fikrini hedef kitle, özellik, pazarlama ve bütçe diye dallandırma.',
    titleEn: 'Product Planning Map',
    descriptionEn: 'Branch a new product idea into audience, features, marketing and budget.',
    code: `mindmap
  root((Yeni ürün))
    Hedef kitle
      Yaş grubu
      İhtiyaçlar
    Özellikler
      Temel
      İleri
    Pazarlama
      Sosyal medya
      Blog
    Bütçe`,
    codeEn: `mindmap
  root((New product))
    Target audience
      Age group
      Needs
    Features
      Core
      Advanced
    Marketing
      Social media
      Blog
    Budget`,
  },
  {
    id: 'tpl-timeline-company',
    type: 'timeline',
    title: 'Şirket Tarihçesi',
    description: 'Bir şirketin ya da projenin yıllara yayılan önemli anları.',
    titleEn: 'Company History',
    descriptionEn: 'The key moments of a company or project across the years.',
    code: `timeline
    title Şirket tarihçesi
    2022 : Kuruluş : İlk 3 çalışan
    2023 : İlk ürün yayınlandı
    2024 : 10.000 kullanıcı : Yatırım alındı
    2025 : Yurt dışına açılma
    2026 : Mobil uygulama`,
    codeEn: `timeline
    title Company history
    2022 : Founded : First 3 employees
    2023 : First product released
    2024 : 10,000 users : Raised funding
    2025 : Expanded abroad
    2026 : Mobile app`,
  },
  {
    id: 'tpl-quadrant-eisenhower',
    type: 'quadrant',
    title: 'Eisenhower Matrisi',
    description: 'Görevleri aciliyet ve önem eksenlerinde dört gruba ayırma.',
    titleEn: 'Eisenhower Matrix',
    descriptionEn: 'Sort tasks into four groups by urgency and importance.',
    code: `quadrantChart
    title Görev önceliklendirme
    x-axis Acil değil --> Acil
    y-axis Önemli değil --> Önemli
    quadrant-1 Hemen yap
    quadrant-2 Planla
    quadrant-3 Ele
    quadrant-4 Devret
    Müşteri şikayeti: [0.85, 0.9]
    Eğitim planı: [0.2, 0.8]
    Gereksiz toplantı: [0.7, 0.2]
    Sosyal medya: [0.2, 0.15]`,
    codeEn: `quadrantChart
    title Task prioritization
    x-axis Not urgent --> Urgent
    y-axis Not important --> Important
    quadrant-1 Do now
    quadrant-2 Schedule
    quadrant-3 Eliminate
    quadrant-4 Delegate
    Customer complaint: [0.85, 0.9]
    Training plan: [0.2, 0.8]
    Pointless meeting: [0.7, 0.2]
    Social media: [0.2, 0.15]`,
  },
  {
    id: 'tpl-xychart-sales',
    type: 'xychart',
    title: 'Aylık Satış ve Hedef',
    description: 'Aylık satışları çubuk, hedefi çizgi olarak karşılaştırma.',
    titleEn: 'Monthly Sales vs Target',
    descriptionEn: 'Compare monthly sales as bars against a target line.',
    code: `xychart-beta
    title "Aylık satışlar (bin ₺)"
    x-axis ["Oca", "Şub", "Mar", "Nis", "May", "Haz"]
    y-axis "Satış" 0 --> 100
    bar [42, 55, 61, 70, 78, 90]
    line [50, 55, 60, 70, 75, 85]`,
    codeEn: `xychart-beta
    title "Monthly sales (thousand $)"
    x-axis ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
    y-axis "Sales" 0 --> 100
    bar [42, 55, 61, 70, 78, 90]
    line [50, 55, 60, 70, 75, 85]`,
  },

  {
    id: 'tpl-flow-embedded',
    type: 'flowchart',
    title: 'Gömülü Diyagram',
    description: 'Bir akış şemasının içinde tam bir sekans diyagramı.',
    titleEn: 'Embedded Diagram',
    descriptionEn: 'A whole sequence diagram inside a flowchart.',
    code: `flowchart TD
    A[Sipariş alındı] --> B[Ödeme]
    mermaid odeme["Ödeme adımları"] {
        sequenceDiagram
            participant M as Müşteri
            participant P as Ödeme Sağlayıcı
            M->>P: Kart bilgileri
            P-->>M: Onay
    }
    B --> C[Kargoya verildi]`,
    codeEn: `flowchart TD
    A[Order received] --> B[Payment]
    mermaid payment["Payment steps"] {
        sequenceDiagram
            participant C as Customer
            participant P as Payment Provider
            C->>P: Card details
            P-->>C: Approval
    }
    B --> C[Shipped]`,
  },
  {
    id: 'tpl-flow-swimlane',
    type: 'flowchart',
    title: 'Şerit Akış Şeması',
    description: 'Swimlane: her sorumlu kendi şeridinde, oklar şeritler arası.',
    titleEn: 'Swimlane Flowchart',
    descriptionEn: 'Swimlane: each owner in its own lane, edges crossing lanes.',
    code: `swimlane LR
    subgraph TalepEden
      basla([Yeni talep])
    end
    subgraph Inceleyen
      incele{Onaylandı mı?}
      duzelt[Düzeltme iste]
    end
    subgraph Finans
      onayla[Bütçeyi onayla]
      ode[Ödemeyi planla]
    end

    basla --> incele
    incele -- evet --> onayla --> ode
    incele -- hayır --> duzelt --> incele`,
    codeEn: `swimlane LR
    subgraph Requester
      start([New request])
    end
    subgraph Reviewer
      review{Approved?}
      changes[Request changes]
    end
    subgraph Finance
      approve[Approve budget]
      pay[Schedule payment]
    end

    start --> review
    review -- yes --> approve --> pay
    review -- no --> changes --> review`,
  },
  {
    id: 'tpl-c4-context',
    type: 'c4',
    title: 'C4 Bağlam Diyagramı',
    description: 'Sistem, kullanıcıları ve dış sistemler arasındaki ilişkiler.',
    titleEn: 'C4 Context Diagram',
    descriptionEn: 'The system, its users and its external systems.',
    code: `C4Context
title Sipariş Sistemi - Bağlam
Enterprise_Boundary(sirket, "Şirket") {
  Person(musteri, "Müşteri", "Sipariş verir ve kargo takibi yapar.")
  System(siparis, "Sipariş Sistemi", "Siparişlerin alınmasını ve izlenmesini sağlar.")
  System_Ext(eposta, "E-posta Sistemi", "Sipariş onaylarını iletir.")
}
Rel(musteri, siparis, "Sipariş verir", "HTTPS")
BiRel(siparis, eposta, "Onay e-postası gönderir", "SMTP")`,
    codeEn: `C4Context
title Order System - Context
Enterprise_Boundary(company, "Company") {
  Person(customer, "Customer", "Places orders and tracks shipments.")
  System(orders, "Order System", "Lets customers place and track orders.")
  System_Ext(mail, "E-mail System", "Delivers order confirmations.")
}
Rel(customer, orders, "Places orders", "HTTPS")
BiRel(orders, mail, "Sends confirmation e-mails", "SMTP")`,
  },
  {
    id: 'tpl-c4beta-container',
    type: 'c4',
    title: 'C4 Konteyner Diyagramı',
    description: 'Yeni c4-beta sözdizimiyle uygulamalar ve veri tabanları; style ve :::tag ile biçimlendirme.',
    titleEn: 'C4 Container Diagram',
    descriptionEn: 'Apps and databases with the new c4-beta syntax; styled with style and :::tag.',
    features: ['style'],
    code: `c4-beta container
 title Sipariş Platformu - Konteynerler
 person musteri "Müşteri" "Online sipariş verir."
 softwareSystem platform "Sipariş Platformu" "Müşterilerin online sipariş vermesini sağlar." {
   container arayuz "Web Uygulaması" "Sipariş ekranını gösterir." "TypeScript"
   container veritabani "Veritabanı" "Siparişleri saklar." "PostgreSQL" :::depo
}
 softwareSystem eposta "E-posta Sistemi" "Onayları gönderir." :::harici
 style depo shape:cylinder
 musteri --> arayuz : "Kullanır" "HTTPS"
 arayuz --> veritabani : "Okur ve yazar" "SQL"
 arayuz --> eposta : "Onay gönderir" "SMTP"`,
    codeEn: `c4-beta container
 title Order Platform - Containers
 person customer "Customer" "Places orders online."
 softwareSystem platform "Order Platform" "Lets customers order online." {
   container spa "Web App" "Shows the ordering UI." "TypeScript"
   container db "Database" "Stores orders." "PostgreSQL" :::store
}
 softwareSystem mail "E-mail System" "Sends confirmations." :::external
 style store shape:cylinder
 customer --> spa : "Uses" "HTTPS"
 spa --> db : "Reads and writes" "SQL"
 spa --> mail : "Sends confirmations" "SMTP"`,
  },
  {
    id: 'tpl-sankey-budget',
    type: 'sankey',
    title: 'Bütçe Sankey',
    description: 'Bütçeden alt kalemlere akan miktarlar. Etiketler yalnızca ASCII olabilir.',
    titleEn: 'Budget Sankey',
    descriptionEn: 'Amounts flowing from the budget to sub-items. Labels must be ASCII only.',
    code: `sankey
Butce,Personel,700
Butce,Kira,300
Butce,Faturalar,120
Butce,Pazarlama,450
Butce,Arastirma,380
Arastirma,Laboratuvar,250
Arastirma,Seyahat,90
Pazarlama,Reklam,300
Pazarlama,Etkinlik,150`,
    codeEn: `sankey
Budget,Salaries,700
Budget,Rent,300
Budget,Utilities,120
Budget,Marketing,450
Budget,Research,380
Research,Lab,250
Research,Travel,90
Marketing,Ads,300
Marketing,Events,150`,
  },
  {
    id: 'tpl-packet-ipv4',
    type: 'packet',
    title: 'IPv4 Başlığı',
    description: 'Paket diyagramı: bit alanları ve aralıkları.',
    titleEn: 'IPv4 Header',
    descriptionEn: 'Packet diagram: bit fields and ranges.',
    code: `packet
  title IPv4 Başlığı
  0-3: "Sürüm"
  4-7: "IHL"
  8-15: "Servis Tipi"
  16-31: "Toplam Uzunluk"
  32-47: "Tanımlayıcı"
  48-50: "Bayraklar"
  51-63: "Parça Ofseti"
  64-71: "TTL"
  72-79: "Protokol"
  80-95: "Başlık Sağlama"
  96-127: "Kaynak Adres"
  128-159: "Hedef Adres"`,
    codeEn: `packet
  title IPv4 Header
  0-3: "Version"
  4-7: "IHL"
  8-15: "Type of Service"
  16-31: "Total Length"
  32-47: "Identification"
  48-50: "Flags"
  51-63: "Fragment Offset"
  64-71: "TTL"
  72-79: "Protocol"
  80-95: "Header Checksum"
  96-127: "Source Address"
  128-159: "Destination Address"`,
  },
  {
    id: 'tpl-treemap-budget',
    type: 'treemap',
    title: 'Bütçe Ağaç Haritası',
    description: 'Hiyerarşik değerler, değere göre boyutlanan iç içe dikdörtgenler olarak.',
    titleEn: 'Budget Treemap',
    descriptionEn: 'Hierarchical values as nested rectangles sized by value.',
    code: `treemap
  title Yıllık Bütçe
  "Operasyon"
    "Personel": 700
    "Kira": 300
    "Faturalar"
      "Elektrik": 80
  "Pazarlama"
    "Reklam": 450
    "Etkinlik": 150`,
    codeEn: `treemap
  title Annual Budget
  "Operations"
    "Salaries": 700
    "Rent": 300
    "Utilities"
      "Power": 80
  "Marketing"
    "Ads": 450
    "Events": 150`,
  },
  {
    id: 'tpl-radar-skills',
    type: 'radar',
    title: 'Yetenek Radarı',
    description: 'Birkaç eksende mevcut ve hedef değerler.',
    titleEn: 'Capability Radar',
    descriptionEn: 'Current and target values on several axes.',
    code: `radar
  title Yetenek Değerlendirmesi
  axis a["Ölçeklenebilirlik"], b["Güvenilirlik"], c["Güvenlik"], d["Bakım"], e["Kullanılabilirlik"]
  curve simdi["Bu çeyrek"]{
    3, 3, 2, 3, 4
  }
  curve hedef["Hedef"]{
    5, 4, 4, 4, 5
  }
  max 5
  showLegend true`,
    codeEn: `radar
  title Capability Assessment
  axis a["Scalability"], b["Reliability"], c["Security"], d["Maintainability"], e["Usability"]
  curve now["Current quarter"]{
    3, 3, 2, 3, 4
  }
  curve target["Target"]{
    5, 4, 4, 4, 5
  }
  max 5
  showLegend true`,
  },
  {
    id: 'tpl-railroad-syntax',
    type: 'railroad',
    title: 'Sözdizimi Diyagramı',
    description: 'Bir kuralın demiryolu (syntax) diyagramı.',
    titleEn: 'Railroad Diagram',
    descriptionEn: 'The railroad (syntax) diagram of a rule.',
    code: `railroad
accTitle: Sipariş referans sözdizimi
orderRef = sequence(nonterminal("prefix"), terminal("-"), oneOrMore(nonterminal("digit"))) ;
prefix = choice(
    terminal("ORD"),
    terminal("INV")
) ;
digit = oneOrMore(special("digit")) ;`,
    codeEn: `railroad
accTitle: Order reference syntax
orderRef = sequence(nonterminal("prefix"), terminal("-"), oneOrMore(nonterminal("digit"))) ;
prefix = choice(
    terminal("ORD"),
    terminal("INV")
) ;
digit = oneOrMore(special("digit")) ;`,
  },
  {
    id: 'tpl-ishikawa-delivery',
    type: 'ishikawa',
    title: 'Balık Kılçığı',
    description: 'Geç teslimatın olası kök nedenleri; girinti alt nedenleri verir.',
    titleEn: 'Fishbone Diagram',
    descriptionEn: 'Possible root causes of a late delivery; indentation gives sub-causes.',
    code: `ishikawa
  Geç Teslimat
  Süreç
      Siparişler geç toplanıyor
      Onay adımı eksik
  Personel
      Nöbette yeterli kişi yok
  Sistemler
      Araçlar arası eşitleme gecikmesi`,
    codeEn: `ishikawa
  Late Delivery
  Process
      Orders are batched too late
      Missing approval step
  People
      Not enough staff on shift
  Systems
      Sync delays between tools`,
  },
  {
    id: 'tpl-venn-skills',
    type: 'venn',
    title: 'Venn Diyagramı',
    description: 'İki ekibin becerileri ve ortak alanı.',
    titleEn: 'Venn Diagram',
    descriptionEn: 'Two teams, their skills and their overlap; set colors fill the circles.',
    features: ['style'],
    code: `venn
  title Ekip Becerileri
  set tasarim["Tasarım"]: 12
    text "Wireframe"
    text "Tasarım sistemleri"
  set gelistirme["Geliştirme"]: 10
    text "API'ler"
  union tasarim, gelistirme["Ortak"]
    text "Prototipleme"
  style tasarim fill:#ff6b6b
  style gelistirme fill:#4ecdc4`,
    codeEn: `venn
  title Team Skills
  set design["Design"]: 12
    text "Wireframes"
    text "Design systems"
  set engineering["Engineering"]: 10
    text "APIs"
  union design, engineering["Shared"]
    text "Prototyping"
  style design fill:#ff6b6b
  style engineering fill:#4ecdc4`,
  },
  {
    id: 'tpl-wardley-orders',
    type: 'wardley',
    title: 'Wardley Haritası',
    description: 'Bileşenler görünürlük ve evrim eksenlerine göre yerleştirilir.',
    titleEn: 'Wardley Map',
    descriptionEn: 'Components placed on the visibility and evolution axes.',
    code: `wardley
  title Sipariş İşleme Haritası
  evolution Genesis -> Custom Built -> Product -> Commodity
  anchor "Müşteri" [0.95, 0.65]
  component "Sipariş Yönetimi" [0.80, 0.35] label [19, -4]
  component "Web Mağaza" [0.78, 0.65]
  component "Ödeme Servisi" [0.60, 0.72]
  component "Veritabanı" [0.35, 0.80] (build)
  "Müşteri" -> "Sipariş Yönetimi"
  "Sipariş Yönetimi" +> "Web Mağaza" ; serves
  "Web Mağaza" -> "Veritabanı"
  evolve "Sipariş Yönetimi" 0.60`,
    codeEn: `wardley
  title Order Processing Map
  evolution Genesis -> Custom Built -> Product -> Commodity
  anchor "Customer" [0.95, 0.65]
  component "Order Management" [0.80, 0.35] label [19, -4]
  component "Web Shop" [0.78, 0.65]
  component "Payment Service" [0.60, 0.72]
  component "Database" [0.35, 0.80] (build)
  "Customer" -> "Order Management"
  "Order Management" +> "Web Shop" ; serves
  "Web Shop" -> "Database"
  evolve "Order Management" 0.60`,
  },
  {
    id: 'tpl-cynefin-incident',
    type: 'cynefin',
    title: 'Cynefin Çerçevesi',
    description: 'Olay müdahalesinde dört alan ve aralarındaki geçişler.',
    titleEn: 'Cynefin Framework',
    descriptionEn: 'The four domains in incident response and the moves between them.',
    code: `cynefin
  title Olay Müdahalesi
  complex
  "Kök nedeni araştır"
  complicated
  "Uzman analizi iste"
  clear
  "Bilinen düzeltmeyi uygula"
  chaotic
  "Nöbetçiyi hemen ara"
  complex --> complicated : "Örüntü tanımlandı"
  chaotic --> complex : "Denge sağlandı"`,
    codeEn: `cynefin
  title Incident Response
  complex
  "Investigate root cause"
  complicated
  "Ask for expert analysis"
  clear
  "Apply the known fix"
  chaotic
  "Page on-call immediately"
  complex --> complicated : "Pattern identified"
  chaotic --> complex : "Stabilized"`,
  },
  {
    id: 'tpl-usecase-orders',
    type: 'usecase',
    title: 'Kullanım Senaryosu',
    description: 'Aktörler, kullanım senaryoları ve include ilişkisi.',
    titleEn: 'Use Case Diagram',
    descriptionEn: 'Actors, use cases and an include relation.',
    code: `usecase
  direction LR
  actor Musteri("Müşteri")
  actor Personel("Sipariş görevlisi")
  systemBoundary Siparis["Sipariş Sistemi"]
    Gezin("Kataloğa göz at")
    SiparisVer("Sipariş ver")
    Odeme("Ödeme yap") <<Core>>
  end
  Musteri --> Gezin
  Musteri --> SiparisVer
  SiparisVer ..> : include Odeme
  Personel --|> Musteri
  note for Personel "Telefon siparişlerini yönetir"`,
    codeEn: `usecase
  direction LR
  actor Customer("Customer")
  actor Clerk("Order clerk")
  systemBoundary Ordering["Ordering System"]
    Browse("Browse catalogue")
    Order("Place order")
    Pay("Pay") <<Core>>
  end
  Customer --> Browse
  Customer --> Order
  Order ..> : include Pay
  Clerk --|> Customer
  note for Clerk "Handles phone orders"`,
  },
  {
    id: 'tpl-treeview-project',
    type: 'treeView',
    title: 'Proje Dosya Ağacı',
    description: 'Klasör ve dosyaların girinti tabanlı görünümü.',
    titleEn: 'Project File Tree',
    descriptionEn: 'An indentation-based view of folders and files.',
    code: `treeView
  proje/
    src/
      components/
        Button.tsx
        Header.tsx
      index.ts ## uygulama giriş noktası
    package.json ## proje bildirimi
  docs/
    guide.md`,
    codeEn: `treeView
  project/
    src/
      components/
        Button.tsx
        Header.tsx
      index.ts ## application entry point
    package.json ## project manifest
  docs/
    guide.md`,
  },
  {
    id: 'tpl-eventmodeling-cart',
    type: 'eventmodeling',
    title: 'Olay Modelleme',
    description: 'Ekran, komut, olay ve okuma modelinden oluşan zaman çizelgesi.',
    titleEn: 'Event Model',
    descriptionEn: 'A timeline of screens, commands, events and read models.',
    code: `eventmodeling
tf 01 ui SepetEkrani
tf 02 cmd UrunEkle ->> 01 [[UrunVerisi]]
tf 03 evt SepetGuncellendi
tf 04 rmo AcikSepetler ->> 03
tf 05 cmd SiparisiTamamla ->> 01
tf 06 evt SiparisOlusturuldu [[SiparisVerisi]]
data UrunVerisi
{
  stokKodu: "P-1",
  adet: 2
}
data SiparisVerisi
{
  siparisId: 7,
  oncelik: "yuksek"
}`,
    codeEn: `eventmodeling
tf 01 ui CartScreen
tf 02 cmd AddItem ->> 01 [[ItemData]]
tf 03 evt CartChanged
tf 04 rmo OpenCarts ->> 03
tf 05 cmd SubmitOrder ->> 01
tf 06 evt OrderCreated [[OrderData]]
data ItemData
{
  sku: "P-1",
  qty: 2
}
data OrderData
{
  orderId: 7,
  priority: "high"
}`,
  },
  {
    id: 'tpl-agentflow-support',
    type: 'agentflow',
    title: 'Destek Ajan Akışı',
    description: 'Bir ajan akışı: girdi, araç, karar ve bağlayıcı adımları.',
    titleEn: 'Support Agent Flow',
    descriptionEn: 'An agent flow with input, tool, decision and connector steps.',
    code: `agentflow TB
  connector kb["Bilgi Tabanı API'si"]
  kb@{ protocol: "http", endpoint: "https://api.example.com/kb" }
  flow trij["Destek Talebini Sınıflandırma"]
    istek["Talep"]@{ shape: input }
    siniflandir["Sınıflandır"]@{ shape: decision }
    yanit["Taslak Yanıt"]@{ shape: tool, connectorRef: "kb.search", returns: "String" }
    istek --> siniflandir
    siniflandir -- standart --> yanit
    siniflandir -- acil --> yukselt["Eskalasyon"]@{ shape: task }
  end
  politika["Politika Kuralları"]@{ shape: refdoc }
  yanit -.- politika`,
    codeEn: `agentflow TB
  connector kb["Knowledge Base API"]
  kb@{ protocol: "http", endpoint: "https://api.example.com/kb" }
  flow triage["Support Triage"]
    request["Request"]@{ shape: input }
    classify["Classify"]@{ shape: decision }
    answer["Draft Answer"]@{ shape: tool, connectorRef: "kb.search", returns: "String" }
    request --> classify
    classify -- standard --> answer
    classify -- urgent --> escalate["Escalate"]@{ shape: task }
  end
  policy["Policy Guidelines"]@{ shape: refdoc }
  answer -.- policy`,
  },
  {
    id: 'tpl-json-order',
    type: 'json',
    title: 'JSON Belgesi',
    description: 'İç içe JSON yapısının kutular halinde çizimi.',
    titleEn: 'JSON Document',
    descriptionEn: 'A nested JSON structure drawn as boxes.',
    code: `json
{
  "siparis": {
    "id": "A-1042",
    "durum": "kargoda",
    "toplam": 129.95
  },
  "musteri": {
    "ad": "Ayşe Yılmaz",
    "sehir": "İstanbul",
    "dogrulandi": true
  },
  "urunler": [
    { "stokKodu": "P-1", "adet": 2 },
    { "stokKodu": "P-7", "adet": 1 }
  ],
  "notlar": []
}`,
    codeEn: `json
{
  "order": {
    "id": "A-1042",
    "status": "shipped",
    "total": 129.95
  },
  "customer": {
    "name": "Ann Lee",
    "city": "Oslo",
    "verified": true
  },
  "items": [
    { "sku": "P-1", "qty": 2 },
    { "sku": "P-7", "qty": 1 }
  ],
  "notes": []
}`,
  },
  {
    id: 'tpl-yaml-services',
    type: 'json',
    title: 'YAML Belgesi',
    description: 'Bir YAML hizmet tanımının diyagramı.',
    titleEn: 'YAML Document',
    descriptionEn: 'A YAML service definition as a diagram.',
    code: `yaml
servisler:
  web:
    image: nginx
    ports: [80, 443]
  db:
    image: postgres
    restart: always`,
    codeEn: `yaml
services:
  web:
    image: nginx
    ports: [80, 443]
  db:
    image: postgres
    restart: always`,
  },
  {
    id: 'tpl-zenuml-orders',
    type: 'zenuml',
    title: 'ZenUML Sekansı',
    description: 'İç içe çağrı bloklarıyla ZenUML diyagramı.',
    titleEn: 'ZenUML Sequence',
    descriptionEn: 'A ZenUML diagram with nested call blocks.',
    code: `zenuml
  @Actor Musteri as "Müşteri"
  @Boundary Geçidi as "API Ağ Geçidi"
  group Backend {
    SiparisServisi
    @Database SiparisDB as "Sipariş Veritabanı"
  }
  // Yeni bir sipariş verilir
  Musteri->Geçidi: POST /orders
  Geçidi.submit(cart) {
    SiparisServisi.save(cart) {
      SiparisDB.insert(cart)
      return orderId
    }
    return receipt
  }
  Geçidi->Musteri: 201 Created`,
    codeEn: `zenuml
  @Actor Customer
  @Boundary Gateway as "API Gateway"
  group Backend {
    OrderService
    @Database OrdersDB as "Orders DB"
  }
  // Place a new order
  Customer->Gateway: POST /orders
  Gateway.submit(cart) {
    OrderService.save(cart) {
      OrdersDB.insert(cart)
      return orderId
    }
    return receipt
  }
  Gateway->Customer: 201 Created`,
  },
  {
    id: 'tpl-flow-style',
    type: 'flowchart',
    title: 'Ok ve Grup Stilleri',
    description: 'classDef, linkStyle ve subgraph stili: düğümler, oklar ve gruplar ayrı ayrı renklendirilir.',
    titleEn: 'Edge and Group Styles',
    descriptionEn: 'classDef, linkStyle and subgraph styles: nodes, edges and groups colored one by one.',
    features: ['style'],
    code: `flowchart LR
    subgraph TASARIM[Tasarım]
        A[Fikir] --> B[Eskiz]
    end
    subgraph GELISTIRME[Geliştirme]
        C[Kod] --> D[Test]
    end
    B --> C
    D --> E{Onay?}
    E -- evet --> F([Yayınla])
    E -- hayır --> C

    linkStyle 4 stroke:#16a34a,stroke-width:2px
    linkStyle 5 stroke:#dc2626,stroke-dasharray:5 5
    style TASARIM fill:#eef2ff,stroke:#6366f1
    style GELISTIRME fill:#ecfdf5,stroke:#10b981
    classDef onay fill:#fff7ed,stroke:#f97316,stroke-width:2px
    class E onay`,
    codeEn: `flowchart LR
    subgraph DESIGN[Design]
        A[Idea] --> B[Sketch]
    end
    subgraph DEV[Development]
        C[Code] --> D[Test]
    end
    B --> C
    D --> E{Approved?}
    E -- yes --> F([Publish])
    E -- no --> C

    linkStyle 4 stroke:#16a34a,stroke-width:2px
    linkStyle 5 stroke:#dc2626,stroke-dasharray:5 5
    style DESIGN fill:#eef2ff,stroke:#6366f1
    style DEV fill:#ecfdf5,stroke:#10b981
    classDef decision fill:#fff7ed,stroke:#f97316,stroke-width:2px
    class E decision`,
  },
  {
    id: 'tpl-flow-shapes',
    type: 'flowchart',
    title: 'Şekil Kataloğu',
    description: 'Yeni shape sözdizimi (@{ shape: … }) ile on dört düğüm şekli.',
    titleEn: 'Shape Catalog',
    descriptionEn: 'Fourteen node shapes with the shape syntax (@{ shape: … }).',
    features: ['shapes'],
    code: `flowchart LR
    A@{ shape: fr-rect, label: 'Alt süreç' }
    B@{ shape: doc, label: 'Belge' }
    C@{ shape: delay, label: 'Bekleme' }
    D@{ shape: bolt, label: 'Olay' }
    E@{ shape: das, label: 'Disk' }
    F@{ shape: lin-doc, label: 'Veri' }
    G@{ shape: tag-rect, label: 'Etiketli işlem' }
    H@{ shape: bow-rect, label: 'Depolanmış veri' }
    I@{ shape: cross-circ, label: 'Özet' }
    J@{ shape: win-pane, label: 'Dahili bellek' }
    K@{ shape: hourglass, label: 'Harmanla' }
    L@{ shape: folder, label: 'Klasör' }
    M@{ shape: notch-rect, label: 'Kart' }
    N@{ shape: dbl-circ, label: 'Çift daire' }

    A --> B --> C --> D --> E --> F --> G
    H --> I --> J --> K --> L --> M --> N`,
    codeEn: `flowchart LR
    A@{ shape: fr-rect, label: 'Subprocess' }
    B@{ shape: doc, label: 'Document' }
    C@{ shape: delay, label: 'Delay' }
    D@{ shape: bolt, label: 'Event' }
    E@{ shape: das, label: 'Disk' }
    F@{ shape: lin-doc, label: 'Data' }
    G@{ shape: tag-rect, label: 'Tagged process' }
    H@{ shape: bow-rect, label: 'Stored data' }
    I@{ shape: cross-circ, label: 'Summary' }
    J@{ shape: win-pane, label: 'Internal memory' }
    K@{ shape: hourglass, label: 'Collate' }
    L@{ shape: folder, label: 'Folder' }
    M@{ shape: notch-rect, label: 'Card' }
    N@{ shape: dbl-circ, label: 'Double circle' }

    A --> B --> C --> D --> E --> F --> G
    H --> I --> J --> K --> L --> M --> N`,
  },
  {
    id: 'tpl-flow-markdown',
    type: 'flowchart',
    title: 'Markdown Etiketler',
    description: 'Ters tırnak içine alınan etiketlerde kalın, italik ve madde imli liste.',
    titleEn: 'Markdown Labels',
    descriptionEn: 'Bold, italic and a bullet list in labels wrapped in backticks.',
    features: ['markdown'],
    code: `flowchart TD
    A["\`**Sipariş** alındı\`"] --> B{"\`Stok _yeterli_ mi?\`"}
    B -- "\`**Evet**\`" --> C["\`Gönderilecekler:\`"]
    C --> D["\`- Laptop
- Fare
- Çanta\`"]
    B -- "\`**Hayır**\`" --> E["\`_Tedarikçiye_ bildir\`"]`,
    codeEn: `flowchart TD
    A["\`**Order** received\`"] --> B{"\`_Enough_ stock?\`"}
    B -- "\`**Yes**\`" --> C["\`To ship:\`"]
    C --> D["\`- Laptop
- Mouse
- Bag\`"]
    B -- "\`**No**\`" --> E["\`Notify _the supplier_\`"]`,
  },
  {
    id: 'tpl-flow-icons',
    type: 'flowchart',
    title: 'İkonlu Sipariş Akışı',
    description: 'Etiket ve şekil ikonları (Iconify). Yüklenince "fa" paketi açılır; ikonlar api.iconify.design adresinden indirilir.',
    titleEn: 'Order Flow with Icons',
    descriptionEn: 'Label and shape icons (Iconify). Loading it turns on the "fa" pack; icons are downloaded from api.iconify.design.',
    features: ['icons'],
    look: { iconPacks: 'fa' },
    code: `flowchart LR
    K@{ icon: 'fa:fa-user', form: 'circle', label: 'Müşteri', pos: 'b', h: 48 }
    S["fa:fa-cart-shopping Sepete ekle"]
    O["fa:fa-credit-card Ödeme"]
    D@{ icon: 'fa:fa-truck', label: 'Teslimat', pos: 't', h: 48 }

    K --> S --> O --> D
    O -. "fa:fa-triangle-exclamation Ödeme reddedildi" .-> S`,
    codeEn: `flowchart LR
    K@{ icon: 'fa:fa-user', form: 'circle', label: 'Customer', pos: 'b', h: 48 }
    S["fa:fa-cart-shopping Add to cart"]
    O["fa:fa-credit-card Pay"]
    D@{ icon: 'fa:fa-truck', label: 'Delivery', pos: 't', h: 48 }

    K --> S --> O --> D
    O -. "fa:fa-triangle-exclamation Payment declined" .-> S`,
  },
  {
    id: 'tpl-flow-math',
    type: 'flowchart',
    title: 'İkinci Derece Denklem',
    description: 'Etiketlerde TeX matematik ($$…$$). Yüklenince TeX matematik ayarı açılır.',
    titleEn: 'Quadratic Equation',
    descriptionEn: 'TeX math ($$…$$) in labels. Loading it turns on the TeX math setting.',
    features: ['math'],
    look: { math: true },
    code: `flowchart TD
    A["$$ax^2 + bx + c = 0$$"] --> B{"Diskriminant: $$D = b^2 - 4ac$$"}
    B -- "$$D > 0$$" --> C["İki kök: $$x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}$$"]
    B -- "$$D = 0$$" --> E["Tek kök: $$x = -\\frac{b}{2a}$$"]
    B -- "$$D < 0$$" --> F["Reel kök yok"]`,
    codeEn: `flowchart TD
    A["$$ax^2 + bx + c = 0$$"] --> B{"Discriminant: $$D = b^2 - 4ac$$"}
    B -- "$$D > 0$$" --> C["Two roots: $$x_{1,2} = \\frac{-b \\pm \\sqrt{D}}{2a}$$"]
    B -- "$$D = 0$$" --> E["One root: $$x = -\\frac{b}{2a}$$"]
    B -- "$$D < 0$$" --> F["No real roots"]`,
  },
  {
    id: 'tpl-flow-handdrawn',
    type: 'flowchart',
    title: 'El Çizimi Atölye Akışı',
    description: 'Tasarı atölyesi adımları, el çizimi görünümüyle. Yüklenince el çizimi ayarı açılır.',
    titleEn: 'Hand-drawn Workshop Flow',
    descriptionEn: 'Design workshop steps with a sketchy look. Loading it turns on the hand-drawn setting.',
    features: ['handDrawn'],
    look: { handDrawn: true },
    code: `flowchart TD
    A([Fikir]) --> B{Uygulanabilir mi?}
    B -- evet --> C[Hızlı prototip]
    B -- hayır --> D[Geri bildirim topla]
    D --> A
    C --> E{Kullanıcı beğendi mi?}
    E -- evet --> F([Geliştirmeye devret])
    E -- hayır --> D`,
    codeEn: `flowchart TD
    A([Idea]) --> B{Is it feasible?}
    B -- yes --> C[Quick prototype]
    B -- no --> D[Collect feedback]
    D --> A
    C --> E{Did users like it?}
    E -- yes --> F([Hand over to development])
    E -- no --> D`,
  },
  {
    id: 'tpl-flow-themevars',
    type: 'flowchart',
    title: 'Kurumsal Renkler',
    description: 'Baştaki themeVariables ile düğüm, kenar, ok ve grup renkleri; geçerli temadan bağımsız.',
    titleEn: 'Brand Colors',
    descriptionEn: 'Node, border, edge and group colors from the themeVariables header, whatever the current theme.',
    features: ['themeVariables'],
    code: `---
config:
  theme: base
  themeVariables:
    primaryColor: '#e8f0fe'
    primaryBorderColor: '#1a73e8'
    primaryTextColor: '#174ea6'
    lineColor: '#5f6368'
    secondaryColor: '#e6f4ea'
    tertiaryColor: '#fef7e0'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    subgraph GIRIS[Giriş]
        A([Talep]) --> B{Onay?}
    end
    subgraph ISLEM[İşlem]
        B -- evet --> C[Yürüt]
        B -- hayır --> D[Revize et]
    end
    D --> B
    C --> E([Teslim])`,
    codeEn: `---
config:
  theme: base
  themeVariables:
    primaryColor: '#e8f0fe'
    primaryBorderColor: '#1a73e8'
    primaryTextColor: '#174ea6'
    lineColor: '#5f6368'
    secondaryColor: '#e6f4ea'
    tertiaryColor: '#fef7e0'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    subgraph INTAKE[Intake]
        A([Request]) --> B{Approved?}
    end
    subgraph WORK[Work]
        B -- yes --> C[Execute]
        B -- no --> D[Revise]
    end
    D --> B
    C --> E([Deliver])`,
  },
  {
    id: 'tpl-sequence-parallel',
    type: 'sequenceDiagram',
    title: 'Paralel İşlemler ve Zaman Aşımı',
    description: 'par, loop ve critical blokları, kutu grupları, not ve otomatik numaralama.',
    titleEn: 'Parallel Work and Timeout',
    descriptionEn: 'par, loop and critical blocks, boxed groups, a note and autonumber.',
    code: `sequenceDiagram
    autonumber
    box rgb(239, 246, 255) İstemci
        actor K as Kullanıcı
        participant W as Web
    end
    box rgb(240, 249, 235) Sunucu
        participant S as Servis
        participant Q as Kuyruk
    end

    K->>W: Siparişi gönder
    W->>S: POST /siparis
    rect rgb(254, 243, 199)
        Note over S,Q: Ödeme doğrulama
        par Paralel işlemler
            S->>Q: E-posta kuyruğa
        and
            S->>Q: Fatura kuyruğa
        end
    end
    loop Her 2 saniyede
        W->>S: Durumu sor
        S-->>W: Beklemede
    end
    critical 30 saniye içinde
        S-->>W: Onaylandı
    option Zaman aşımı
        S-->>W: Hata
    end`,
    codeEn: `sequenceDiagram
    autonumber
    box rgb(239, 246, 255) Client
        actor U as User
        participant W as Web
    end
    box rgb(240, 249, 235) Server
        participant S as Service
        participant Q as Queue
    end

    U->>W: Submit the order
    W->>S: POST /orders
    rect rgb(254, 243, 199)
        Note over S,Q: Payment verification
        par Parallel work
            S->>Q: Queue the e-mail
        and
            S->>Q: Queue the invoice
        end
    end
    loop Every 2 seconds
        W->>S: Ask for the status
        S-->>W: Pending
    end
    critical Within 30 seconds
        S-->>W: Approved
    option Timed out
        S-->>W: Error
    end`,
  },
  {
    id: 'tpl-state-machine',
    type: 'stateDiagram',
    title: 'Çamaşır Makinesi',
    description: 'İç içe durumlar (composite state) ve durum notu.',
    titleEn: 'Washing Machine',
    descriptionEn: 'Nested (composite) states and a state note.',
    code: `stateDiagram-v2
    state "Kapalı" as Kapali
    state "Çalışıyor" as Calisiyor
    state "Yıkama" as Yikama
    state "Durulama" as Durulama
    state "Sıkma" as Sikma

    [*] --> Kapali
    Kapali --> Calisiyor: başlat
    state Calisiyor {
        [*] --> Yikama
        Yikama --> Durulama: tamam
        Durulama --> Sikma: tamam
        Sikma --> [*]: tamam
        note right of Sikma
            En fazla 1200 dev/dk
        end note
    }
    Calisiyor --> Kapali: bitti`,
    codeEn: `stateDiagram-v2
    state "Off" as Off
    state "Running" as Running
    state "Washing" as Washing
    state "Rinsing" as Rinsing
    state "Spinning" as Spinning

    [*] --> Off
    Off --> Running: start
    state Running {
        [*] --> Washing
        Washing --> Rinsing: done
        Rinsing --> Spinning: done
        Spinning --> [*]: done
        note right of Spinning
            At most 1200 rpm
        end note
    }
    Running --> Off: finished`,
  },
  {
    id: 'tpl-class-payment',
    type: 'classDiagram',
    title: 'Ödeme Modeli',
    description: 'Soyut sınıf, enumerasyon, namespace, generics ve sınıf notları.',
    titleEn: 'Payment Model',
    descriptionEn: 'Abstract class, enumeration, namespace, generics and class notes.',
    code: `classDiagram
    direction LR
    class Odeme {
        <<abstract>>
        +Decimal tutar
        +ode()* Decimal
        #dogrula() bool
    }
    class KrediKarti {
        +ode() Decimal
    }
    class Havale {
        +ode() Decimal
    }
    class Durum {
        <<enumeration>>
        BEKLEMEDE
        ODENDI
        IPTAL
    }
    class Fatura {
        +string no
        +List~Kalem~ kalemler
    }
    class Kalem {
        +int adet
        +Decimal tutar
    }
    namespace Banka {
        class Hesap {
            +string iban
        }
    }

    Odeme <|-- KrediKarti
    Odeme <|-- Havale
    Fatura *-- "1..*" Kalem : içerir
    Fatura o-- Durum : durumu
    Havale ..> Hesap : havale yapar
    note for Fatura "Bir faturada en az bir kalem olmalı"
    note for Odeme "Soyut sınıf: doğrudan örneklenemez"`,
    codeEn: `classDiagram
    direction LR
    class Payment {
        <<abstract>>
        +Decimal amount
        +pay()* Decimal
        #validate() bool
    }
    class CreditCard {
        +pay() Decimal
    }
    class BankTransfer {
        +pay() Decimal
    }
    class Status {
        <<enumeration>>
        PENDING
        PAID
        CANCELLED
    }
    class Invoice {
        +string number
        +List~LineItem~ items
    }
    class LineItem {
        +int quantity
        +Decimal amount
    }
    namespace Bank {
        class Account {
            +string iban
        }
    }

    Payment <|-- CreditCard
    Payment <|-- BankTransfer
    Invoice *-- "1..*" LineItem : contains
    Invoice o-- Status : status
    BankTransfer ..> Account : transfers to
    note for Invoice "An invoice has at least one line item"
    note for Payment "Abstract class: never instantiated directly"`,
  },
  {
    id: 'tpl-git-trunk',
    type: 'gitGraph',
    title: 'Trunk-Based Geliştirme',
    description: 'Kısa ömürlü özellik dalı, cherry-pick ile hotfix ve sürüm etiketleri.',
    titleEn: 'Trunk-Based Development',
    descriptionEn: 'A short-lived feature branch, a cherry-picked hotfix and release tags.',
    code: `gitGraph
    commit id: "v1.0.0"
    branch feature/arama
    commit id: "arama ekle"
    checkout main
    commit id: "docs"
    checkout feature/arama
    commit id: "arama düzelt"
    checkout main
    merge feature/arama tag: "v1.1.0"
    branch hotfix/giris
    commit id: "giriş hatası" type: HIGHLIGHT
    checkout main
    cherry-pick id: "giriş hatası" tag: "v1.1.1"
    commit`,
    codeEn: `gitGraph
    commit id: "v1.0.0"
    branch feature/search
    commit id: "add search"
    checkout main
    commit id: "docs"
    checkout feature/search
    commit id: "search fix"
    checkout main
    merge feature/search tag: "v1.1.0"
    branch hotfix/login
    commit id: "login bug" type: HIGHLIGHT
    checkout main
    cherry-pick id: "login bug" tag: "v1.1.1"
    commit`,
  },
  {
    id: 'tpl-gantt-website',
    type: 'gantt',
    title: 'Web Sitesi Yenileme',
    description: 'Kritik görevler (crit), hafta sonları istisnası (excludes) ve kilometre taşı.',
    titleEn: 'Website Redesign',
    descriptionEn: 'Critical tasks (crit), excluded weekends (excludes) and a milestone.',
    code: `gantt
    title Web Sitesi Yenileme
    dateFormat YYYY-MM-DD
    axisFormat %d.%m
    excludes weekends

    section Keşif
    İçerik envanteri      :a1, 2027-02-01, 6d
    Tasarım               :crit, a2, after a1, 8d

    section Geliştirme
    Statik sayfalar       :b1, after a2, 10d
    Form ve arama         :crit, b2, after a2, 6d

    section Yayın
    Erişilebilirlik testi :c1, after b1, 4d
    Canlıya alma          :milestone, m1, after c1, 0d`,
    codeEn: `gantt
    title Website Redesign
    dateFormat YYYY-MM-DD
    axisFormat %d.%m
    excludes weekends

    section Discovery
    Content inventory     :a1, 2027-02-01, 6d
    Design                :crit, a2, after a1, 8d

    section Development
    Static pages          :b1, after a2, 10d
    Forms and search      :crit, b2, after a2, 6d

    section Release
    Accessibility testing :c1, after b1, 4d
    Go live               :milestone, m1, after c1, 0d`,
  },
  {
    id: 'tpl-mindmap-shapes',
    type: 'mindmap',
    title: 'Şekilli Zihin Haritası',
    description: 'Dallara biçim vermek: kare, yuvarlak, daire, bulut, altıgen ve asimetrik.',
    titleEn: 'Mind Map with Shapes',
    descriptionEn: 'Shaping branches: square, rounded, circle, cloud, hexagon and asymmetric.',
    code: `mindmap
  root((Yayın günü))
    (Yayın öncesi)
      [Kontrol listesi]
      ((Ekip toplantısı))
      )Durum sayfası(
    (Yayın)
      ))Siren((
      {{Kanvas düzeni}}
      >Notlar
    (Yayın sonrası)
      İzleme
      Geri alma planı`,
    codeEn: `mindmap
  root((Release day))
    (Before the release)
      [Checklist]
      ((Team meeting))
      )Status page(
    (Release)
      ))Siren((
      {{Canvas layout}}
      >Notes
    (After the release)
      Monitoring
      Rollback plan`,
  },
  {
    id: 'tpl-mindmap-icons',
    type: 'mindmap',
    title: 'İkonlu Akıllı Ev Haritası',
    description: 'Zihin haritasında etiket ikonları ve ::icon() süsü. Yüklenince "fa" paketi açılır.',
    titleEn: 'Smart Home Map with Icons',
    descriptionEn: 'Label icons and the ::icon() decoration in a mind map. Loading it turns on the "fa" pack.',
    features: ['icons'],
    look: { iconPacks: 'fa' },
    code: `mindmap
  root((fa:fa-house Akıllı ev))
    fa:fa-lightbulb Aydınlatma
      fa:fa-toggle-on Anahtarlar
      fa:fa-moon Gece modu
    Isıtma
      ::icon(fa:fa-temperature-half)
      Oturma odası
      Yatak odası
    fa:fa-shield-halved Güvenlik
      fa:fa-camera Kameralar
      fa:fa-bell Alarm`,
    codeEn: `mindmap
  root((fa:fa-house Smart home))
    fa:fa-lightbulb Lighting
      fa:fa-toggle-on Switches
      fa:fa-moon Night mode
    Heating
      ::icon(fa:fa-temperature-half)
      Living room
      Bedroom
    fa:fa-shield-halved Security
      fa:fa-camera Cameras
      fa:fa-bell Alarm`,
  },
  {
    id: 'tpl-usecase-extend',
    type: 'usecase',
    title: 'Kullanım Senaryosu: include ve extend',
    description: 'include ve extend ilişkileriyle genişletilmiş kullanım senaryosu.',
    titleEn: 'Use Case: include and extend',
    descriptionEn: 'A use case diagram extended with include and extend relations.',
    code: `usecase
  direction LR
  actor Musteri("Müşteri")
  actor Yonetici("Yönetici")
  systemBoundary Magaza("Mağaza")
    Sepet("Sepete ekle")
    Odeme("Ödeme yap")
    Kupon("Kupon kullan")
    Rapor("Satış raporu")
  end
  Musteri --> Sepet
  Musteri --> Odeme
  Musteri --> Kupon
  Yonetici --> Rapor
  Kupon ..> : extend Odeme
  Odeme ..> : include Sepet`,
    codeEn: `usecase
  direction LR
  actor Customer("Customer")
  actor Manager("Manager")
  systemBoundary Shop("Shop")
    Cart("Add to cart")
    Payment("Pay")
    Coupon("Use coupon")
    Report("Sales report")
  end
  Customer --> Cart
  Customer --> Payment
  Customer --> Coupon
  Manager --> Report
  Coupon ..> : extend Payment
  Payment ..> : include Cart`,
  },
  {
    id: 'tpl-c4beta-component',
    type: 'c4',
    title: 'C4 Bileşen Diyagramı',
    description: 'Bir konteynerin içindeki bileşenler ve dış veritabanına bağlantı.',
    titleEn: 'C4 Component Diagram',
    descriptionEn: 'The components inside a container and their link to an external database.',
    code: `c4-beta component
 title Sipariş Platformu - Bileşenler
 container api "API" "Sipariş API'si" {
   component controller "Sipariş Denetleyici" "HTTP uç noktaları" "Spring Boot"
   component service "Sipariş Servisi" "İş kuralları" "Java"
   component repo "Sipariş Deposu" "Kalıcılık" "JPA"
 }
 softwareSystem db "Veritabanı" "Siparişleri saklar"
 controller --> service : "Çağırır"
 service --> repo : "Kaydet"
 repo --> db : "SQL"`,
    codeEn: `c4-beta component
 title Order Platform - Components
 container api "API" "Order API" {
   component controller "Order Controller" "HTTP endpoints" "Spring Boot"
   component service "Order Service" "Business rules" "Java"
   component repo "Order Repository" "Persistence" "JPA"
 }
 softwareSystem db "Database" "Stores orders"
 controller --> service : "Calls"
 service --> repo : "Saves"
 repo --> db : "SQL"`,
  },
  {
    id: 'tpl-pie-brand',
    type: 'pie',
    title: 'Marka Renklerinde Pasta',
    description: 'themeVariables içindeki pie1…pie4 ile dilim renkleri.',
    titleEn: 'Pie in Brand Colors',
    descriptionEn: 'Slice colors from pie1…pie4 in themeVariables.',
    features: ['themeVariables'],
    code: `---
config:
  theme: base
  themeVariables:
    pie1: '#0057ff'
    pie2: '#ff4696'
    pie3: '#0e9f6e'
    pie4: '#f59e0b'
    pieTitleColor: '#1a1f2e'
---
pie showData
    title Pazar kanalları
    "Arama" : 40
    "Sosyal" : 30
    "E-posta" : 20
    "Diğer" : 10`,
    codeEn: `---
config:
  theme: base
  themeVariables:
    pie1: '#0057ff'
    pie2: '#ff4696'
    pie3: '#0e9f6e'
    pie4: '#f59e0b'
    pieTitleColor: '#1a1f2e'
---
pie showData
    title Marketing channels
    "Search" : 40
    "Social" : 30
    "E-mail" : 20
    "Other" : 10`,
  },
  {
    id: 'tpl-info',
    type: 'info',
    title: 'Bilgi',
    description: 'Diyagramı çizen Mermaid sürümünü gösterir.',
    titleEn: 'Info',
    descriptionEn: 'Shows the Mermaid version that draws the diagram.',
    code: `info
  accTitle: Mermaid sürümü`,
    codeEn: `info
  accTitle: Mermaid version`,
  },
]

export const DEFAULT_TEMPLATE = TEMPLATES[0]
