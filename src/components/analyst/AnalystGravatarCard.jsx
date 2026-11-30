export const AnalystGravatarCard = ({ data }) => {
  if (!data || data.length === 0) return null;

  return data.map((item, index) => (
    <div
      key={index}
      className="w-full h-full bg-zinc-900/60 border border-white/5 rounded-xl p-4"
    >
      <div className="flex items-center gap-3 mb-4">
        <img
          src="https://gravatar.com/images/favicon-192x192.png"
          alt="Gravatar"
          className="w-5 h-5"
        />
        <h2 className="text-zinc-100 text-base font-semibold">Gravatar</h2>
      </div>
      <div className="text-zinc-300 flex items-start space-x-8">
        {item.avatar_url && (
          <img
            src={item.avatar_url}
            alt={item.username}
            className="object-cover w-32 h-32 rounded-xl border-2 border-white/10"
          />
        )}
        <div className="flex flex-col space-y-2">
          <p>
            <strong className="text-zinc-100">Username:</strong> {item.username}
          </p>
          {item.profile_url && (
            <p>
              <strong className="text-zinc-100">Profile:</strong>{" "}
              <a
                href={item.profile_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:underline"
              >
                View profile
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  ));
};
