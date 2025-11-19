import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { InterviewType } from "../../../../../lib/Constants";
import { ArrowRight, CreditCard, Crown } from "lucide-react";
import { useCredits } from "@/hooks/useCredits";
import Link from "next/link";

function FormContainer({ onHandleInputChange, GoToNext }) {
  const [selectedTypes, setSelectedTypes] = useState([]);
  const { userCredits, isPremium, loading: creditsLoading } = useCredits();

  useEffect(() => {
    onHandleInputChange("type", selectedTypes);
  }, [selectedTypes]);

  const AddInterviewType = (type) => {
    const alreadySelected = selectedTypes.includes(type);
    if (!alreadySelected) {
      setSelectedTypes((prev) => [...prev, type]);
    } else {
      const result = selectedTypes.filter((item) => item !== type);
      setSelectedTypes(result);
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 p-6 lg:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Job Position */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Job Position
            </label>
            <Input
              placeholder="e.g. Full Stack Developer"
              className="w-full px-4 py-3 text-base lg:text-lg border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
              onChange={(event) =>
                onHandleInputChange("jobPosition", event.target.value)
              }
            />
          </div>

          {/* Interview Duration */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Interview Duration
            </label>
            <Select onValueChange={(value) => onHandleInputChange("duration", value)}>
              <SelectTrigger className="w-full px-4 py-3 text-base lg:text-lg border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                <SelectValue placeholder="Select Duration" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="5" className="text-base lg:text-lg py-3">5 Minutes</SelectItem>
                <SelectItem value="15" className="text-base lg:text-lg py-3">15 Minutes</SelectItem>
                <SelectItem value="30" className="text-base lg:text-lg py-3">30 Minutes</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Right Column */}
        <div>
          {/* Job Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Job Description
            </label>
            <Textarea
              placeholder="Enter detailed job description, requirements, and responsibilities..."
              className="h-[200px] lg:h-[280px] w-full px-4 py-3 text-base lg:text-lg border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 resize-none"
              onChange={(event) =>
                onHandleInputChange("jobDescription", event.target.value)
              }
            />
          </div>
        </div>
      </div>

      {/* Interview Type */}
      <div className="mt-6 lg:mt-8 mb-8">
        <label className="block text-sm font-semibold text-gray-700 mb-4">
          Interview Type
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {InterviewType.map((type, index) => (
            <div
              key={index}
              className={`flex items-center gap-3 p-3 lg:p-4 rounded-xl cursor-pointer transition-all duration-300 border-2 hover:scale-105 hover:shadow-lg
                ${
                  selectedTypes.includes(type.title)
                    ? "bg-purple-600 text-white border-purple-600 shadow-lg"
                    : "bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-700"
                }`}
              onClick={() => AddInterviewType(type.title)}
            >
              <type.icon className="w-4 h-4 lg:w-5 lg:h-5 flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium">{type.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Credits Info (free users only, once credits finished loading) */}
      {!isPremium && !creditsLoading && (
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CreditCard className="h-6 w-6 text-blue-600" />
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Credits Remaining:{' '}
                  <span className="text-blue-600">
                    {userCredits}
                  </span>
                </p>
                <p className="text-xs text-gray-600">
                  {userCredits > 0 ? 'Each interview uses 1 credit' : 'No credits remaining'}
                </p>
              </div>
            </div>
            {userCredits <= 0 && (
              <Link href="/premium">
                <Button size="sm" className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white">
                  <Crown className="h-4 w-4 mr-2" /> Upgrade
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Generate Button */}
      <div className="flex justify-center pt-4">
        <Button
          onClick={()=>GoToNext()}
          disabled={!isPremium && !creditsLoading && userCredits <= 0}
          className="w-full sm:w-auto bg-purple-600 hover:bg-purple-700 text-white px-6 sm:px-8 py-3 lg:py-4 text-base lg:text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {!isPremium && !creditsLoading && userCredits <= 0
            ? 'No Credits Available'
            : 'Generate Questions'
          }
          <ArrowRight className="ml-2 lg:ml-3 h-4 w-4 lg:h-5 lg:w-5" />
        </Button>
      </div>

      {!isPremium && !creditsLoading && userCredits <= 0 && (
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600 mb-3">
            You've used all your free credits. Upgrade to Premium for unlimited interviews!
          </p>
          <Link href="/premium">
            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white">
              <Crown className="h-4 w-4 mr-2" /> Go Premium
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}

export default FormContainer;
