import { useNavigate } from "react-router-dom";

const DeviceBlocked = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-blur text-white px-4 z-10 text-center">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="size-16 text-red-400 mb-6"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
        />
      </svg>
      <h1 className="text-2xl md:text-3xl font-bold mb-3">This device has been blocked</h1>
      <p className="text-gray-400 max-w-md">
        Your account has restricted access to approved devices only, and this
        device isn&apos;t one of them. Contact an administrator if you believe
        this is a mistake.
      </p>
      <button
        type="button"
        onClick={() => navigate("/login")}
        className="mt-6 px-4 py-2 bg-lime-400 font-semibold text-gray-900 rounded hover:bg-lime-500 transition-colors"
      >
        Back to login
      </button>
    </div>
  );
};

export default DeviceBlocked;
