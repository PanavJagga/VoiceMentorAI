import React from 'react';
import { CheckCircle } from 'lucide-react';

function QuestionListContainer({questionList}) {
    return (
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 p-6 lg:p-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6 lg:mb-8">
                <div className="flex items-center justify-center w-12 h-12 bg-purple-600 rounded-xl flex-shrink-0">
                    <CheckCircle className="h-6 w-6 text-white" />
                </div>
                <div className="text-center sm:text-left">
                    <h2 className="text-xl lg:text-2xl font-bold text-gray-900">Generated Interview Questions</h2>
                    <p className="text-gray-600 text-sm lg:text-base">Review and customize your AI-generated questions</p>
                </div>
            </div>

            {/* Questions List */}
            <div className="space-y-3 lg:space-y-4 max-h-[60vh] overflow-y-auto">
                {questionList.map((q, idx) => (
                    <div
                        key={idx}
                        className="group bg-purple-50 border border-purple-200 rounded-xl p-4 lg:p-6 transition-all duration-300"
                    >
                        <div className="flex items-start gap-3 lg:gap-4">
                            <div className="flex items-center justify-center w-7 h-7 lg:w-8 lg:h-8 bg-purple-600 rounded-lg text-white font-bold text-xs lg:text-sm flex-shrink-0">
                                {idx + 1}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-gray-900 font-medium leading-relaxed mb-3 text-sm lg:text-base">
                                    {q.question}
                                </p>
                                <div className="flex items-center gap-2">
                                    <span className="px-2 lg:px-3 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
                                        {q.type}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Summary */}
            <div className="mt-6 lg:mt-8 p-4 bg-purple-50 border border-purple-200 rounded-xl">
                <p className="text-xs lg:text-sm text-gray-700 text-center">
                    <span className="font-semibold text-purple-700">{questionList.length} questions</span> generated successfully.
                    Ready to create your interview!
                </p>
            </div>
        </div>
    )
}
export default QuestionListContainer