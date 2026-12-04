import CaptureImg from "../assets/Capture.PNG";

const AboutUs = () => {
    return (
        <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-200">

            {/* Full-Width Image - Full Fit, No Crop */}
            <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen bg-black">
                <img
                    src={CaptureImg}
                    alt="Algérie Télécom"
                    className="w-full object-contain"
                />
            </div>

            {/* Content Section */}
            <div className="max-w-4xl mx-auto px-5 py-10 leading-relaxed">

                <p className="mb-5 text-lg text-zinc-700 dark:text-zinc-300">
                    Algérie Télécom est le leader du marché algérien des télécommunications,
                    un secteur en pleine croissance. L’entreprise propose une gamme complète de
                    services de téléphonie fixe et d’Internet destinés aussi bien aux clients
                    résidentiels qu’aux professionnels. Cette position dominante repose sur une
                    politique d’innovation continue, adaptée aux attentes des utilisateurs et
                    orientée vers les nouveaux usages numériques.
                </p>

                <p className="mb-5 text-lg text-zinc-700 dark:text-zinc-300">
                    Société par actions à capitaux publics, Algérie Télécom opère dans les domaines
                    des télécommunications, de la téléphonie fixe et des services Internet.
                    Elle a été créée suite à la loi 2000/03 du 5 août 2000 portant restructuration
                    du secteur des Postes et Télécommunications. Cette loi a séparé les activités
                    postales de celles des télécommunications et a établi les règles générales
                    encadrant les deux secteurs. La décision du Conseil National des Participations
                    de l’État (CNPE) du 1er mars 2001 a officialisé la création de l’Entreprise
                    Publique Économique « Algérie Télécom ».
                </p>

                <p className="mb-5 text-lg text-zinc-700 dark:text-zinc-300">
                    Algérie Télécom est ainsi régie par ce cadre légal, lui conférant le statut
                    d’entreprise publique économique sous forme de société par actions (SPA).
                    Son capital social s’élève à 115.000.000.000,00 DZD. L’entreprise est inscrite
                    au Centre National du Registre de Commerce depuis le 11 mai 2002 sous le numéro
                    02B 0018083.
                </p>

            </div>
        </div>
    );
};

export default AboutUs;