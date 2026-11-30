import { Check, X } from "lucide-react";
import { useIsEmpty } from "../../hook/useIsEmpty";
import { useState, useEffect } from "react";
import instance from "../../api/axios";
import IconWithFallback from "../IconWithFallback";
import RcPopup from "../RcPopup";
import CreditReportModal from "../CreditReportModal";
import { toast } from "react-toastify";
import useAuthContext from "../../context/AuthContext";

// Re-themed copy of TelProfileCard.jsx for the Analyst Data panel: same
// fields and interactive behavior, a quiet graphite surface with a single
// muted-amber accent reserved for the subject name and primary actions.

const InfoList = ({ title, items, onCreditReport }) => {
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
              {typeof item.value === "string" && item.value.includes("\n") ? (
                <span className="whitespace-pre-line">{item.value}</span>
              ) : (
                item.value
              )}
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
            {onCreditReport &&
              (item.key === "pan_number" || item.key === "PAN Number") &&
              item.value && (
                <button
                  className="ml-2 px-3 py-1 rounded bg-amber-500 text-zinc-950 font-medium text-xs hover:bg-amber-400 transition-colors"
                  onClick={() => onCreditReport(item.value)}
                >
                  Credit report
                </button>
              )}
          </li>
        ))}
      </ul>
    </div>
  );
};

const DataCard = ({ title, items, onCreditReport }) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="bg-zinc-900/60 rounded-xl p-6 min-h-[150px] flex flex-col justify-between border border-white/5">
      <InfoList title={title} items={items} onCreditReport={onCreditReport} />
    </div>
  );
};

const AnalystTelProfileCard = ({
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
  const [selectedRC, setSelectedRC] = useState(null);
  const [selectedUpi, setSelectedUpi] = useState(null);
  const [selectedChallan, setSelectedChallan] = useState(null);
  const [upiData, setUpiData] = useState(null);
  const [rcData, setRcData] = useState(null);
  const [challanData, setChallanData] = useState(null);
  const [loading, setLoading] = useState(false);
  const { updateUser, hasSufficientCredits } = useAuthContext();
  const [creditModalOpen, setCreditModalOpen] = useState(false);
  const [creditModalData, setCreditModalData] = useState({
    pan: "",
    name: "",
    mobile: "",
  });

  const handleRCClick = async (rc) => {
    setSelectedRC(rc);
    setRcData(null);
    setLoading(true);
    if (!hasSufficientCredits()) {
      toast.warning("Insufficient credits. Please upgrade your plan.");
      return;
    }
    try {
      const response = await instance.post("/api/rcfull-details", {
        id_number: rc,
      });
      const credits = response.data?.credits;
      const data = response.data?.data || {};
      if (credits !== undefined) {
        updateUser({ credits });
      }
      setRcData(data.data || {});
    } catch (err) {
      if (err.response?.status === 402) {
        const message = err.response?.data?.message || "Insufficient credits.";
        toast.warning(message);
      } else {
        toast.error("something went Wrong");
      }
      setRcData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleUpiClick = async (upi) => {
    setLoading(true);
    setUpiData(null);
    setSelectedUpi(upi);
    if (!hasSufficientCredits()) {
      toast.warning("Insufficient credits. Please upgrade your plan.");
      return;
    }
    try {
      const response = await instance.post("/api/upifull-details", {
        upi_id: upi,
      });
      const credits = response.data?.credits;
      const data = response.data?.data || {};
      if (credits !== undefined) {
        updateUser({ credits });
      }
      setUpiData(data.data || {});
    } catch (err) {
      if (err.response?.status === 402) {
        const message = err.response?.data?.message || "Insufficient credits.";
        toast.warning(message);
      } else {
        toast.error("something went Wrong");
      }
      setUpiData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleCreditReport = (panNumber) => {
    const name =
      profile.fullNames?.find((n) => n.source === "Gov")?.value || "";
    const mobile =
      profile.phones?.find((ph) => ph.source === "Gov")?.value || "";
    setCreditModalData({ pan: panNumber, name, mobile });
    setCreditModalOpen(true);
  };

  const handleChallanClick = async (rc) => {
    if (!hasSufficientCredits()) {
      toast.warning("Insufficient credits. Please upgrade your plan.");
      return;
    }
    setLoading(true);
    setSelectedChallan(rc);
    setChallanData(null);

    try {
      const response = await instance.post("/api/rc-challan-details", {
        rc_number: rc,
      });

      const credits = response.data?.credits;
      if (credits !== undefined) {
        updateUser({ credits });
      }
      const details = response.data?.data?.data || {};
      const isEmpty =
        !details.challan_details || details.challan_details.length === 0;

      if (isEmpty) {
        toast.warning("No data found on this RC number");
      }

      setChallanData(details || {});
    } catch (err) {
      if (err.response?.status === 402) {
        const message = err.response?.data?.message || "Insufficient credits.";
        toast.warning(message);
      } else {
        toast.error("Failed to fetch RC details");
      }
      setChallanData(null);
    } finally {
      setLoading(false);
    }
  };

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
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-8 flex items-center gap-3">
            <span className="inline-block w-2 h-12 md:h-8 bg-amber-400 rounded-full"></span>
            <h2 className="text-xl md:text-2xl font-semibold text-zinc-100 tracking-tight">
              Profile summary:{" "}
              <span className="text-amber-400">{userInput}</span>
            </h2>
            {profile.isSpam && (
              <span className="text-red-400 text-sm font-medium">
                Marked as spam
              </span>
            )}
          </div>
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
          <DataCard title="Phone numbers" items={profile.phones} />
          <DataCard title="Emails" items={profile.emails} />
          <DataCard title="Basic info" items={profile.basicInfo} />
          <DataCard title="Bank details" items={profile.bankDetails} />
          <DataCard
            title="UPI IDs"
            items={
              Array.isArray(profile.upiDetails)
                ? profile.upiDetails.map((upi, idx) => ({
                    value: (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-4"
                      >
                        <span className="text-zinc-300 font-medium">
                          {upi.value}
                        </span>
                        <button
                          onClick={() => handleUpiClick(upi.value)}
                          className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-500 text-zinc-950 font-medium hover:bg-amber-400 transition-colors text-sm"
                        >
                          View details
                        </button>
                      </div>
                    ),
                    source: upi.source,
                  }))
                : profile.upiDetails
                ? [
                    {
                      value: (
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-zinc-300 font-medium">
                            {profile.upiDetails.value}
                          </span>
                          <button
                            onClick={() =>
                              handleUpiClick(profile.upiDetails.value)
                            }
                            className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-500 text-zinc-950 font-medium hover:bg-amber-400 transition-colors text-sm"
                          >
                            View details
                          </button>
                        </div>
                      ),
                      source: profile.upiDetails.source,
                    },
                  ]
                : []
            }
          />
          <DataCard
            title="Identity proofs"
            items={profile.idProofs}
            onCreditReport={handleCreditReport}
          />
          <DataCard title="Verified address" items={profile.verifiedAddress} />
          <DataCard title="Locations" items={profile.locations} />
          <DataCard title="Country codes" items={profile.countryCodes} />
          <DataCard title="Carriers" items={profile.carriers} />
          <DataCard title="Job profiles" items={profile.jobProfiles} />
          <DataCard title="Bio" items={profile.telBio} />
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
                      <IconWithFallback platform={link.key.toLowerCase()} size={22} />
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
          <DataCard
            title="RC numbers"
            items={profile.rcNumber.map((rc) => ({
              value: (
                <div
                  key={rc}
                  className="flex items-center justify-between gap-4"
                >
                  <span className="text-zinc-300 font-medium">{rc}</span>
                  <button
                    onClick={() => handleRCClick(rc)}
                    className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-500 text-zinc-950 font-medium hover:bg-amber-400 transition-colors text-sm"
                  >
                    View details
                  </button>
                  <button
                    onClick={() => handleChallanClick(rc)}
                    className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-500 text-zinc-950 font-medium hover:bg-amber-400 transition-colors text-sm"
                  >
                    Challan details
                  </button>
                </div>
              ),
            }))}
          />
        </div>

        {Object.keys(profile.socialMediaPresence).length > 0 && (
          <div className="bg-zinc-900/60 p-6 rounded-xl border border-white/5 mb-4">
            <h3 className="text-base font-medium mb-4 text-zinc-100">
              Internet presence
            </h3>
            <ul className="divide-y divide-white/5">
              {Object.entries(profile.socialMediaPresence).map(
                ([platform, isPresent]) => (
                  <li
                    key={platform}
                    className="flex items-center justify-between py-3"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-6 h-6 md:w-10 md:h-10 rounded-full bg-white/5 flex items-center justify-center">
                        <IconWithFallback platform={platform} size={24} />
                      </div>
                      <span className="capitalize text-sm md:text-base font-medium text-zinc-200">
                        {platform}
                      </span>
                    </div>
                    {isPresent ? (
                      <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/10 text-emerald-400 font-medium text-xs md:text-sm">
                        <Check size={16} />
                        Active
                      </span>
                    ) : (
                      <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-400/10 text-red-400 font-medium text-xs md:text-sm">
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

        <div className="grid md:grid-cols-2 gap-6 text-zinc-300 text-sm">
          {profile?.isBusiness && (
            <div className="bg-white/[0.03] p-4 rounded-lg border border-white/5">
              <h3 className="font-medium text-zinc-100">Whatsapp business account</h3>
              <p className="text-zinc-400">{profile?.isBusiness ? "Yes" : "No"}</p>
            </div>
          )}
          {profile?.imsi && (
            <div className="bg-white/[0.03] p-4 rounded-lg border border-white/5">
              <h3 className="font-medium text-zinc-100">Phone IMSI</h3>
              <p className="text-zinc-300 font-mono">{profile?.imsi || "N/A"}</p>
            </div>
          )}
          {profile?.lastUpdated && (
            <div className="bg-white/[0.03] p-4 rounded-lg border border-white/5">
              <h3 className="font-medium text-zinc-100">Phone status</h3>
              <p className={profile?.lastUpdated ? "text-zinc-300" : "text-red-400"}>
                {profile?.lastUpdated}
              </p>
            </div>
          )}

          {profile.facebook?.profile_url && (
            <div className="md:col-span-2">
              <h3 className="font-medium text-zinc-100">Facebook profile</h3>
              <a
                href={profile.facebook.profile_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-300 hover:underline break-all"
              >
                {profile.facebook.profile_url}
              </a>
            </div>
          )}
        </div>
      </div>

      <RcPopup
        id={selectedChallan || selectedUpi || selectedRC}
        type={selectedChallan ? "challan" : selectedUpi ? "upi" : "rc"}
        data={selectedChallan ? challanData : selectedUpi ? upiData : rcData}
        loading={loading}
        onClose={() => {
          setSelectedRC(null);
          setSelectedUpi(null);
          setSelectedChallan(null);
        }}
      />

      <CreditReportModal
        open={creditModalOpen}
        onClose={() => setCreditModalOpen(false)}
        pan={creditModalData.pan}
        name={creditModalData.name}
        mobile={creditModalData.mobile}
      />
    </>
  );
};

export default AnalystTelProfileCard;
