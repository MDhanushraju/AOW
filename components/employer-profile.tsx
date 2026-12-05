import { Edit } from "lucide-react";
import Image from "next/image";

export default function EmployerProfile() {
  return (
    <div className="text-white">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8 bg-white/10 rounded-lg p-5 sm:p-6">
        <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full overflow-hidden bg-gradient-to-b from-gray-300 to-gray-400 flex-shrink-0">
          <Image
            src="/images/homepage/5.png"
            alt="Profile"
            width={160}
            height={160}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1 w-full text-center md:text-left">
          <div className="flex justify-center md:justify-between items-start gap-2">
            <h1 className="text-2xl sm:text-4xl font-bold mb-2">Robert Jane</h1>
            <button
              type="button"
              aria-label="Edit profile"
              className="text-white hover:text-blue-200 p-1"
            >
              <Edit className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>
          </div>

          <h2 className="text-xl sm:text-2xl mb-4">Amazon</h2>

          <div className="space-y-2">
            <p className="text-base sm:text-lg">
              <span className="font-medium">Department : </span>
              Human Resource
            </p>
            <p className="text-base sm:text-lg">
              <span className="font-medium">Contact No : </span>
              6380101407
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
