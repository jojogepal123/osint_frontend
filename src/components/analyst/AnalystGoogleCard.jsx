export const AnalystGoogleCard = ({ emailData }) => {
  // Live search results nest the profile under PROFILE_CONTAINER; saved
  // results store the already-unwrapped profile directly as emailData.
  const profile = emailData?.PROFILE_CONTAINER?.profile ?? emailData;

  if (!profile) return null;

  const personId = profile.personId;
  const email = profile.emails?.PROFILE?.value;
  const name = profile.names?.PROFILE?.fullname;
  const profilePhoto = profile.profilePhotos?.PROFILE?.url;
  const sourceId = profile.sourceIds?.PROFILE?.lastUpdated;

  return (
    <div className="w-full h-full bg-zinc-900/60 border border-white/5 rounded-xl p-4">
      <div className="flex items-center gap-3 mb-4">
        <img
          src="https://www.google.com/favicon.ico"
          alt="Google"
          className="w-5 h-5"
        />
        <h2 className="text-zinc-100 text-base font-semibold">Google profile</h2>
      </div>

      <div className="text-zinc-300 flex flex-col sm:flex-row sm:items-start sm:space-x-6 space-y-4 sm:space-y-0">
        {profilePhoto && (
          <div className="flex justify-center sm:block">
            <img
              src={profilePhoto}
              alt="Profile"
              referrerPolicy="no-referrer"
              className="w-24 h-24 sm:w-32 sm:h-32 rounded-md border-2 border-white/10 object-cover"
            />
          </div>
        )}

        <div className="space-y-2 text-sm sm:text-base">
          {name && (
            <p>
              <strong className="text-zinc-100">Name:</strong> {name}
            </p>
          )}
          {email && (
            <p>
              <strong className="text-zinc-100">Email:</strong> {email}
            </p>
          )}
          {personId && (
            <>
              <p>
                <strong className="text-zinc-100">Maps profile:</strong>{" "}
                <a
                  href={`https://www.google.com/maps/contrib/${personId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-400 hover:underline break-all"
                >
                  View maps
                </a>
              </p>
              <p>
                <strong>Person ID:</strong> {personId}
              </p>
            </>
          )}
          {sourceId && (
            <p>
              <strong>Last updated at:</strong> {sourceId}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
