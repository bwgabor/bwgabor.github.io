---
title: Docker CI/CD Demo - Reprodukálható CI/CD környezet Vagrant és Docker alapon
description: "Teljesen reprodukálható, Vagrant-alapú CI/CD demókörnyezet: öt konténer (Gitea, Jenkins, Docker Registry, Nginx Proxy Manager, Portainer), push-triggered Jenkins pipeline, és egy egyszerű nginx demo alkalmazás, amelyet a pipeline automatikusan buildel, registrybe pusholja, majd újraindít. A <code>vagrant up</code> egyetlen paranccsal felépíti a VM-et és elindítja mind az öt konténert; az ezt követő egyszeri beállítás (Gitea admin user és repó, Jenkins pluginek és webhook, registry auth) után viszont már minden git push automatikusan végigfuttatja a pipeline-t a futó konténerig."
short_description: "Teljesen reprodukálható CI/CD demókörnyezet Vagrant és Docker alapon: 5 konténer, push-triggered Jenkins pipeline, walking skeleton szemlélettel felépítve."
draft: false
date: 2026-08-06
github: https://github.com/bwgabor/docker-cicd-demo
technologies: [Vagrant, Docker, Jenkins, Gitea, NPM]
icon: box-seam
---

|              |                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------ |
| **Stack**    | Vagrant, VirtualBox, Docker, Docker Compose, Jenkins, Gitea, Docker Registry, Nginx Proxy Manager, Portainer |
| **Szerepem** | Tervezés, infrastruktúra és pipeline felépítése egyedül                                                      |

{.img-thumbnail .table .my-4}

## Miért csináltam {.section-title .my-4}

Rendszermérnökként dolgozom, és most a DevOps és felhő alapú rendszerek irányába bővítem a tudásomat. Ez a projekt egy DevOps kurzuson tanultak gyakorlati, kézzelfogható alkalmazása volt: nem elég elméletben érteni a CI/CD folyamatokat, meg is akartam építeni egyet a nulláról, minden hibával és javítással együtt, amivel egy éles projektben is találkoznék. Hosszabb távon ez a fajta gyakorlati tapasztalat - és maga a projekt, mint portfólió-elem - a karrierváltást és az álláskeresést szolgálja.

## Mit építettem {.section-title .my-4}

A rendszer öt konténerből áll, amelyeket a Vagrant VM egyetlen provisioning lépésben állít fel:

- **Gitea** - a demo alkalmazás forráskódjának git szervere
- **Jenkins** - egyedi image-ből épített CI/CD szerver, Docker socket hozzáféréssel (Docker-outside-of-Docker modell)
- **Docker Registry** - saját, basic auth-hal védett image registry
- **Nginx Proxy Manager** - a konténerek névalapú elérése (`gitea.local`, `jenkins.local` stb.)
- **Portainer** - opcionális Docker felügyeleti UI

**Két-repo modell.** A projekt tudatosan két repóra van szétválasztva:

| Repo         | Tartalom                                                                                             | Hol él                |
| ------------ | ---------------------------------------------------------------------------------------------------- | --------------------- |
| **Platform** | docker-compose, Vagrantfile, provisioning script, Jenkins Dockerfile, NPM konfiguráció, dokumentáció | GitHub                |
| **Demo app** | index.html, Dockerfile, Jenkinsfile                                                                  | Gitea (a VM-en belül) |

{.img-thumbnail .table .my-4}

Ez a szétválasztás modellezi, hogy a valóságban is külön él az infrastruktúra és az alkalmazás kódja - így a demo pipeline is valós forgatókönyvet tesztel, nem csak egy monolitikus repót.

<!-- SCREENSHOT PLACEHOLDER: architektúra-ábra a konténerekről, hálózatról, portokról -->
![PLACEHOLDER: architektúra-ábra](/assets/img/docker-cicd-demo/architecture-diagram.svg){.img-thumbnail}


## Hogyan dolgoztam {.section-title .my-4}

Walking skeleton szemlélettel építettem fel a projektet: először egy minimális, de végponttól végpontig működő vázat hoztam létre (VM fut, Docker települ), majd erre rétegenként húztam fel a funkcionalitást:

1. **Réteg 0 - Előkészítés**: a meglévő, félig kész repó átvizsgálása, döntési log arról, mi marad, mi módosul, mi törlődik
2. **Réteg 1 - Alap infrastruktúra**: Vagrantfile, idempotens provisioning script, egyedi Jenkins image, mind az öt konténer docker-compose-ban
3. **Réteg 2 - Gitea & Jenkins réteg**: Gitea inicializálás, Jenkins plugin-ek és Gitea webhook bekötése, Nginx Proxy Manager és Portainer beállítása
4. **Réteg 3 - App & Pipeline réteg**: a demo alkalmazás fájljai, Jenkinsfile (build → push → deploy)
5. **Réteg 4 - Validáció**: teljes end-to-end teszt, valódi Gitea push-tól a futó app konténerig
6. **Réteg 5 - Dokumentáció & lezárás**: README, reprodukciós útmutató, architektúra-dokumentáció

Ez a megközelítés azért volt hasznos, mert minden réteg után volt egy működő, tesztelhető állapot - a hibák így korán, kis darabokban jelentkeztek, nem egy nagy integrációs lépés végén.

## Kihívások és megoldások {.section-title .my-4}

**Docker socket jogosultság a Jenkins konténerben.** A Jenkinsnek hozzá kellett férnie a host Docker socketjéhez ahhoz, hogy konténeren kívül tudjon image-eket buildelni és futtatni (Docker-outside-of-Docker). Az első verzióban a Jenkins folyamat rootként futott a socket eléréséhez, ami biztonsági kockázatot jelentett. A végleges megoldásban az `entrypoint.sh` futásidőben szinkronizálja a docker group GID-jét a host socketjéhez, és a Jenkins folyamat a kevésbé jogosult `jenkins` userrel indul.

**A Gitea webhook nem indította el a Jenkins pipeline-t.** A Gitea alapértelmezetten blokkolta a belső Docker hálózaton belüli webhook kéréseket (`ALLOWED_HOST_LIST`), ezt explicit engedélyezéssel kellett feloldani, és környezeti változóként rögzíteni a docker-compose-ban a reprodukálhatóság miatt. Utána is előfordult, hogy a Gitea sikeresen (200 OK) kiküldte a payloadot, de a Jenkins beépített Gitea plugin triggere nem reagált rá - ezt végül a robusztusabb **Generic Webhook Trigger** pluginre váltással oldottam meg.

**Registry elérés: konténernév vs. `localhost`.** Mivel a Jenkins a host Docker socketjét mountolja, minden általa indított Docker parancs hálózati szempontból a hoszt kontextusában fut, nem a Compose belső hálózatán. Emiatt a belső `registry:5000` helyett a hostra publikált `localhost:5001` portot kellett használni a Jenkins pipeline-ban - ez nem magától értetődő, amíg meg nem érti az ember a Docker-outside-of-Docker modell hálózati következményeit.

**Idempotens provisioning.** A cél az volt, hogy `vagrant destroy && vagrant up` mindig hiba nélkül, emberi beavatkozás nélkül állítsa vissza a teljes stacket. Ehhez minden telepítési és build lépés elé `if` guard került (pl. „csak akkor buildeld az image-et, ha még nem létezik”), így a script többször is lefuttatható ugyanazzal az eredménnyel.

<!-- SCREENSHOT PLACEHOLDER: Jenkins pipeline zöld stage-ekkel (Checkout, Build, Push, Deploy) -->
![PLACEHOLDER: Jenkins pipeline futása](/assets/img/docker-cicd-demo/nginx-static-site-pipeline-stages.png){.img-thumbnail}

## Eredmény {.section-title .my-4}

A teljes folyamat végponttól végpontig validálva van: egy Gitea push automatikusan elindítja a Jenkins pipeline-t, mind a négy stage (Checkout, Build image, Push image, Deploy container) lefut, és a frissített alkalmazás azonnal elérhető a böngészőből. A dokumentáció (`README.md`, `docs/architecture.md`, `docs/platform-setup.md`, `docs/jenkins-gitea-setup.md`) lépésről lépésre leírja, hogyan lehet a környezetet nulláról reprodukálni.

<!-- SCREENSHOT PLACEHOLDER: futó demo alkalmazás böngészőben -->
![PLACEHOLDER: futó demo alkalmazás](/assets/img/docker-cicd-demo/demo-app.png){.img-thumbnail}

<!-- SCREENSHOT PLACEHOLDER: Portainer dashboard az 5 futó konténerrel -->
![PLACEHOLDER: Portainer dashboard](/assets/img/docker-cicd-demo/portainer.png){.img-thumbnail}

## Tanulságok {.section-title .my-4}

- **A walking skeleton szemlélet valóban felgyorsítja a hibakeresést** - amikor minden réteg után volt egy működő állapot, a problémák mindig kis, jól körülhatárolt darabokban jelentkeztek, nem egy nagy integrációs katasztrófaként a végén.
- **A hálózati modell megértése (Docker-outside-of-Docker) kulcsfontosságú** - a legtöbb elakadás (registry port, webhook, proxy 502) valójában arra vezethető vissza, hogy melyik konténer melyik hálózati kontextusban „látja” a többit.
- **Az idempotencia nem luxus, hanem alapkövetelmény** - ha egy provisioning script nem futtatható le biztonságosan többször, a reprodukálhatóság ígérete hamis marad.

## Kód és dokumentáció {.section-title .my-4}

A teljes forráskód, a provisioning script és a részletes reprodukciós dokumentáció elérhető a GitHub repóban:

**[github.com/bwgabor/docker-cicd-demo](https://github.com/bwgabor/docker-cicd-demo)**