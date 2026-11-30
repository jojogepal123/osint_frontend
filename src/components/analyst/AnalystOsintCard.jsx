import { FaUser, FaPhone, FaEnvelope, FaChevronDown } from "react-icons/fa";
import { useState, useEffect, useCallback } from "react";

// Re-themed copy of components/cards/OsintCard.jsx for the Analyst panel.

export const AnalystOsintCard = ({ data = [] }) => {
  const [openDropdowns, setOpenDropdowns] = useState(() => {
    const initialState = {};
    data.forEach((_, index) => {
      initialState[index] = false;
    });
    return initialState;
  });
  if (!Array.isArray(data) || data.length === 0) return null;

  const getValue = (obj, key) => {
    const keys = Array.isArray(key) ? key : [key];
    return keys.reduce((value, k) => {
      if (value) return value;
      return obj[k] || obj[k.toLowerCase()] || null;
    }, null);
  };

  const toggleDropdown = (index) => {
    setOpenDropdowns((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const getImageUrl = useCallback((result) => {
    const possibleImageKeys = [
      "image", "imageUrl", "avatar", "avatarUrl",
      "profileImage", "profileImageUrl", "photo",
      "photoUrl", "picture", "pictureUrl",
      "profileUrl",
    ];
    const imageUrl = getValue(result, possibleImageKeys);
    const isValidImageUrl = (url) => {
      if (!url) return false;
      return (
        url.match(/\.(jpeg|jpg|gif|png|webp)$/i) != null ||
        url.startsWith("http") ||
        url.startsWith("data:image")
      );
    };
    return isValidImageUrl(imageUrl) ? imageUrl : null;
  }, []);

  useEffect(() => {
    setOpenDropdowns((prev) => {
      const newState = {};
      data.forEach((_, index) => {
        if (prev[index] !== undefined) {
          newState[index] = prev[index];
        }
      });
      return newState;
    });
  }, [data.length]);

  return (
    <div className="w-full mt-4 p-4 rounded-lg">
      <div className="flex flex-wrap gap-6">
        {data.map((result, index) => {
          const name = getValue(result, ["name", "fullName"]);
          const phone = getValue(result, ["phone", "phoneNumber", "mobile"]);
          const email = getValue(result, ["email", "emailAddress"]);
          const imageUrl = getImageUrl(result);

          const remainingData = Object.entries(result).filter(
            ([key]) =>
              ![
                "name", "fullName", "phone", "phoneNumber", "mobile",
                "email", "emailAddress", "image", "imageUrl", "avatar",
                "avatarUrl", "profileImage", "photo", "picture", "profileUrl",
              ].includes(key.toLowerCase()),
          );

          return (
            <div key={index} className="w-full md:w-[calc(50%-0.75rem)]">
              <div className="relative bg-zinc-900/60 border border-white/5 rounded-xl overflow-hidden">
                <div className="p-6 min-h-40 flex flex-col items-center border-b border-white/5">
                  <div className="w-20 h-20 rounded-full overflow-hidden mb-4 bg-white/5">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={name || "User"}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "";
                          e.target.className = "hidden";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FaUser className="w-10 h-10 text-zinc-500" />
                      </div>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-zinc-100 mb-4">
                    {name || "Unknown user"}
                  </h3>
                  <div className="grid grid-cols-2 gap-4 w-full">
                    {phone && (
                      <div className="flex items-center gap-2 text-zinc-400">
                        <FaPhone className="text-zinc-500" />
                        <span className="text-sm">{phone}</span>
                      </div>
                    )}
                    {email && (
                      <div className="flex items-center gap-2 text-zinc-400">
                        <FaEnvelope className="text-zinc-500" />
                        <span className="text-sm truncate">{email}</span>
                      </div>
                    )}
                  </div>
                </div>

                {remainingData.length > 0 && (
                  <div className="relative">
                    <button
                      onClick={() => toggleDropdown(index)}
                      aria-expanded={openDropdowns[index]}
                      className="w-full p-4 flex items-center justify-between text-zinc-300 hover:bg-white/[0.03] transition-colors duration-200 border-t border-white/5"
                    >
                      <span className="text-sm font-medium">Additional information</span>
                      <FaChevronDown
                        className={`transform transition-transform duration-200 ${openDropdowns[index] ? "rotate-180" : ""}`}
                      />
                    </button>

                    <div
                      aria-hidden={!openDropdowns[index]}
                      className={`w-full bg-white/[0.02] border-t border-white/5 transition-all duration-300 ease-in-out ${
                        openDropdowns[index] ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
                      } overflow-hidden`}
                    >
                      <div className="p-6 space-y-2">
                        {remainingData.map(([key, value], i) => (
                          <div key={i} className="text-zinc-300 text-sm">
                            <span className="capitalize font-medium text-zinc-400">
                              {key}:
                            </span>{" "}
                            <span className="break-words">
                              {typeof value === "object"
                                ? JSON.stringify(value)
                                : String(value ?? "")}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
