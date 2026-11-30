import { Check, X } from "lucide-react";
import { useIsEmpty } from "../../hook/useIsEmpty";
import IconWithFallback from "../IconWithFallback";
import { useEffect } from "react";

// Re-themed copy of EmailProfileCard.jsx for the Analyst Data panel: same
// fields, a quiet graphite surface with a single muted-amber accent.

const InfoList = ({ title, items }) => {
  if (!items || items.length === 0) return null;

  return (
    <div>
      <h3 className="text-sm font-medium text-zinc-300 mb-2">{title}</h3>
      <ul className="list-disc ml-5 text-zinc-300 space-y-1">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-center gap-2">
            <span>
              {item.key ? (
                <span className="font-medium text-zinc-200">{item.key}:</span>
              ) : null}{" "}
              {item.value}
            </span>
            {item.source && (
              <span className="text-xs text-zinc-500 ml-2">
                ({item.source})
              </span>
            )}
            {item.url && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-2 px-3 py-1 rounded-full bg-blue-400/10 text-blue-300 font-medium text-xs hover:bg-blue-400/20 transition-colors"
              >
                {item.urlLabel || "View Profile"}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

const DataCard = ({ title, items }) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="bg-zinc-900/60 rounded-xl p-6 min-h-[150px] flex flex-col justify-between border border-white/5">
      <InfoList title={title} items={items} />
    </div>
  );
};

const iconMap = {
  "X (Twitter)": "twitter",
  "Chess.Com": "chesscom",
  "Google+": "googleplus",
  Picsart: "picsartstudio",
};

const getIconUrl = (platform) => {
  const key =
    iconMap[platform] || platform.toLowerCase().replace(/[\s().]/g, "");
  return `https://cdn.jsdelivr.net/npm/simple-icons@v10/icons/${key}.svg`;
};

const AnalystEmailProfileCard = ({
  profile,
  userInput,
  modalOpen,
  setModalOpen,
  selectedImage,
  setSelectedImage,
}) => {
  const isEmpty = useIsEmpty(profile);
  if (isEmpty) return null;

  useEffect(() => {
    if (modalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [modalOpen]);

  return (
    <>
      {modalOpen && selectedImage && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-80"
          onClick={() => setModalOpen(false)}
        >
          <img
            src={selectedImage}
            alt="Full View"
            className="max-w-[90vw] max-h-[90vh] min-w-[400px] rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="absolute top-6 right-8 text-white text-3xl font-bold bg-black bg-opacity-50 rounded-full px-3 py-1 hover:bg-opacity-80 transition"
            onClick={() => setModalOpen(false)}
          >
            &times;
          </button>
        </div>
      )}
      <div className="space-y-4 bg-zinc-900/60 rounded-xl p-6 text-zinc-300 border border-white/5">
        <div className="mb-8 flex items-center gap-3">
          <span className="inline-block w-2 h-12 md:h-8 bg-amber-400 rounded-full"></span>
          <h2 className="text-xl md:text-2xl font-semibold text-zinc-100 tracking-tight">
            Profile summary: <span className="text-amber-400">{userInput}</span>
          </h2>
        </div>
        <div className="flex flex-col md:flex-row items-center gap-4">
          {profile.profileImages?.length > 0 && (
            <div className="flex flex-wrap gap-4 items-center">
              {profile.profileImages.map((img, idx) => (
                <div key={idx} className="relative flex flex-col items-center">
                  <img
                    src={img.value}
                    alt={`Profile ${idx}`}
                    className="w-32 h-32 rounded-full object-cover border-2 border-white/10 cursor-pointer"
                    referrerPolicy="no-referrer"
                    onClick={() => {
                      setModalOpen(true);
                      setSelectedImage(img.value);
                    }}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "/no-image.png";
                    }}
                  />
                  <span className="absolute bottom-2 right-2 bg-amber-400 text-zinc-950 text-xs px-2 py-0.5 rounded-full font-medium">
                    {img.source}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DataCard title="Full names and alias" items={profile.fullNames} />
          <DataCard title="Usernames" items={profile.userNames} />
          <DataCard title="Phone numbers" items={profile.phoneNumbers} />
          <DataCard title="Emails" items={profile.emails} />
          <DataCard title="Basic info" items={profile.basicInfo} />
          <DataCard title="Locations" items={profile.locations} />
          <DataCard title="Last updated" items={profile.lastUpdated} />
          {profile.qualifications?.length > 0 && (
            <DataCard
              title="Qualifications"
              items={profile.qualifications.map((q) => ({
                key: `${q.degree} in ${q.field}`,
                value: `${q.school} (${q.startYear} - ${q.endYear})`,
                source: q.source,
                url: q.url,
                urlLabel: "View School",
              }))}
            />
          )}

          {profile.experience?.length > 0 && (
            <DataCard
              title="Experience"
              items={profile.experience.map((e) => ({
                key: e.title,
                value: `${e.company} (${e.startYear} - ${e.endYear})`,
                source: e.source,
                url: e.url,
                urlLabel: "View Company",
              }))}
            />
          )}

          {profile.skills?.length > 0 && (
            <DataCard
              title="Skills"
              items={profile.skills.map((s) => ({
                value: s.value,
                source: s.source,
              }))}
            />
          )}
          <DataCard title="Bio" items={profile.shBio} />
          <DataCard title="Experience" items={profile.shExperience} />
          <DataCard title="Education" items={profile.shEducation} />
          <DataCard title="Skills" items={profile.shSkills} />
          <DataCard title="Certifications" items={profile.shCertifications} />
          <DataCard title="Organizations" items={profile.shOrganizations} />
          <DataCard title="Awards and honors" items={profile.shHonorAwards} />
          {profile.shSocialLinks?.length > 0 && (
            <div className="bg-zinc-900/60 rounded-xl p-6 border border-white/5">
              <h3 className="text-sm font-medium text-zinc-300 mb-4">
                Social profiles
              </h3>
              <div className="flex flex-col gap-2">
                {profile.shSocialLinks.map((link, i) => (
                  <a
                    key={i}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] hover:bg-white/5 border border-white/5 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center shrink-0">
                      <img
                        src={getIconUrl(link.key.toLowerCase())}
                        alt={link.key}
                        className="w-5 h-5 object-contain"
                        style={{ filter: "invert(1)" }}
                        onError={(e) => {
                          e.target.style.display = "none";
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-zinc-100 font-medium text-sm capitalize">
                        {link.key.toLowerCase()}
                      </p>
                      <p className="text-zinc-500 text-xs truncate">{link.value}</p>
                    </div>
                    <span className="text-amber-400 text-xs font-medium shrink-0">
                      View →
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {Object.keys(profile.socialMediaPresence).length > 0 && (
          <div className="bg-zinc-900/60 p-6 rounded-xl border border-white/5">
            <h3 className="text-base font-medium mb-3 text-zinc-100">
              Internet presence
            </h3>
            <ul className="space-y-2">
              {Object.entries(profile.socialMediaPresence).map(
                ([platform, isPresent]) => (
                  <li
                    key={platform}
                    className="flex items-center justify-between py-3"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-6 h-6 md:w-10 md:h-10 rounded-full bg-white/5 flex items-center justify-center">
                        <IconWithFallback platform={platform} size={28} />
                      </div>
                      <span className="capitalize text-sm md:text-base font-medium text-zinc-200">
                        {platform}
                      </span>
                    </div>
                    {isPresent ? (
                      <span className="flex items-center gap-2 px-4 py-1 rounded-full bg-emerald-400/10 text-emerald-400 font-medium text-xs md:text-sm">
                        <Check size={16} />
                        Active
                      </span>
                    ) : (
                      <span className="flex items-center gap-2 px-4 py-1 rounded-full bg-red-400/10 text-red-400 font-medium text-xs md:text-sm">
                        <X size={16} />
                        Inactive
                      </span>
                    )}
                  </li>
                )
              )}
            </ul>
          </div>
        )}
      </div>
    </>
  );
};

export default AnalystEmailProfileCard;
