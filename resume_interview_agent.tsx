import React, { useState } from 'react';
import { Upload, FileText, Target, MessageSquare, Download, Loader2, CheckCircle, AlertCircle, Briefcase, TrendingUp } from 'lucide-react';

const ResumeInterviewAgent = () => {
  const [step, setStep] = useState('upload');
  const [resumeData, setResumeData] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [interviewPrep, setInterviewPrep] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Agent 1: Resume Parser
  const parseResume = async (text) => {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        messages: [{
          role: "user",
          content: `You are a Resume Parser Agent. Extract structured data from this resume.

Resume Text:
${text}

Return ONLY valid JSON (no markdown, no backticks) with this exact structure:
{
  "name": "string",
  "contact": {"email": "string", "phone": "string", "location": "string"},
  "summary": "string",
  "experience": [{"role": "string", "company": "string", "duration": "string", "bullets": ["string"]}],
  "skills": ["string"],
  "education": [{"degree": "string", "school": "string", "year": "string"}],
  "projects": [{"name": "string", "description": "string", "technologies": ["string"]}]
}`
        }]
      })
    });

    const data = await response.json();
    const text_content = data.content.find(c => c.type === 'text')?.text || '';
    return JSON.parse(text_content.trim());
  };

  // Agent 2: Job Description Analyzer
  const analyzeJD = async (jd) => {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 2000,
        messages: [{
          role: "user",
          content: `You are a Job Description Analyzer Agent. Extract key requirements.

Job Description:
${jd}

Return ONLY valid JSON (no markdown, no backticks):
{
  "role": "string",
  "company": "string",
  "required_skills": ["string"],
  "preferred_skills": ["string"],
  "key_responsibilities": ["string"],
  "experience_level": "string"
}`
        }]
      })
    });

    const data = await response.json();
    const text_content = data.content.find(c => c.type === 'text')?.text || '';
    return JSON.parse(text_content.trim());
  };

  // Agent 3: ATS Scorer & Optimizer
  const scoreAndOptimize = async (resume, jd_analysis) => {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        messages: [{
          role: "user",
          content: `You are an ATS Scoring Agent. Analyze resume match against job requirements.

Resume Skills: ${resume.skills.join(', ')}
Required Skills: ${jd_analysis.required_skills.join(', ')}
Preferred Skills: ${jd_analysis.preferred_skills.join(', ')}

Resume Experience:
${JSON.stringify(resume.experience, null, 2)}

Key Responsibilities:
${jd_analysis.key_responsibilities.join('\n')}

Return ONLY valid JSON (no markdown, no backticks):
{
  "ats_score": 0-100,
  "matching_skills": ["string"],
  "missing_required_skills": ["string"],
  "missing_preferred_skills": ["string"],
  "keyword_density": "low|medium|high",
  "recommendations": [
    {
      "type": "add_skill|improve_bullet|add_keyword",
      "priority": "high|medium|low",
      "suggestion": "string",
      "example": "string"
    }
  ],
  "optimized_bullets": [
    {
      "original": "string",
      "improved": "string",
      "reason": "string"
    }
  ]
}`
        }]
      })
    });

    const data = await response.json();
    const text_content = data.content.find(c => c.type === 'text')?.text || '';
    return JSON.parse(text_content.trim());
  };

  // Agent 4: Interview Preparation Generator
  const generateInterviewPrep = async (resume, jd_analysis) => {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 6000,
        messages: [{
          role: "user",
          content: `You are an Interview Preparation Agent. Generate comprehensive interview prep based on resume and job requirements.

Resume:
${JSON.stringify(resume, null, 2)}

Job Requirements:
${JSON.stringify(jd_analysis, null, 2)}

Return ONLY valid JSON (no markdown, no backticks):
{
  "behavioral_questions": [
    {
      "question": "string",
      "star_answer": {
        "situation": "string",
        "task": "string",
        "action": "string",
        "result": "string"
      },
      "tips": ["string"]
    }
  ],
  "technical_questions": [
    {
      "question": "string",
      "key_points": ["string"],
      "example_answer": "string"
    }
  ],
  "company_questions": [
    {
      "question": "string",
      "talking_points": ["string"]
    }
  ],
  "questions_to_ask": ["string"]
}`
        }]
      })
    });

    const data = await response.json();
    const text_content = data.content.find(c => c.type === 'text')?.text || '';
    return JSON.parse(text_content.trim());
  };

  // Handle file upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setError('');

    try {
      // Read file as text (simulating PDF parsing)
      const text = await file.text();
      
      // Agent 1: Parse resume
      const parsed = await parseResume(text);
      setResumeData(parsed);
      setStep('jd');
    } catch (err) {
      setError('Failed to parse resume. Please ensure it\'s a text file or try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Handle job description analysis
  const handleAnalyzeJD = async () => {
    if (!jobDescription.trim()) {
      setError('Please enter a job description');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Agent 2: Analyze JD
      const jd_analysis = await analyzeJD(jobDescription);
      
      // Agent 3: Score and optimize
      const score_data = await scoreAndOptimize(resumeData, jd_analysis);
      
      setAnalysis({
        jd: jd_analysis,
        score: score_data
      });
      
      setStep('results');
    } catch (err) {
      setError('Failed to analyze job description. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Generate interview prep
  const handleGenerateInterview = async () => {
    setLoading(true);
    setError('');

    try {
      // Agent 4: Generate interview prep
      const prep = await generateInterviewPrep(resumeData, analysis.jd);
      setInterviewPrep(prep);
      setStep('interview');
    } catch (err) {
      setError('Failed to generate interview prep. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Export optimized resume
  const handleExport = () => {
    const content = `OPTIMIZED RESUME - ATS Score: ${analysis.score.ats_score}/100

${resumeData.name}
${resumeData.contact.email} | ${resumeData.contact.phone} | ${resumeData.contact.location}

SUMMARY
${resumeData.summary}

EXPERIENCE
${resumeData.experience.map(exp => `
${exp.role} at ${exp.company} (${exp.duration})
${exp.bullets.map(b => `• ${b}`).join('\n')}
`).join('\n')}

OPTIMIZED BULLETS
${analysis.score.optimized_bullets.map(opt => `
Original: ${opt.original}
Improved: ${opt.improved}
Reason: ${opt.reason}
`).join('\n---\n')}

SKILLS
${resumeData.skills.join(', ')}

RECOMMENDATIONS
${analysis.score.recommendations.map(r => `• [${r.priority.toUpperCase()}] ${r.suggestion}`).join('\n')}
`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'optimized_resume.txt';
    a.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Briefcase className="w-12 h-12 text-blue-600 mr-3" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI Resume & Interview Agent
            </h1>
          </div>
          <p className="text-gray-600">Multi-agent AI system for resume optimization and interview preparation</p>
        </div>

        {/* Progress Indicator */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center ${step === 'upload' ? 'text-blue-600' : 'text-gray-400'}`}>
              <Upload className="w-5 h-5 mr-2" />
              <span className="font-medium">Upload</span>
            </div>
            <div className="w-12 h-0.5 bg-gray-300"></div>
            <div className={`flex items-center ${step === 'jd' ? 'text-blue-600' : 'text-gray-400'}`}>
              <FileText className="w-5 h-5 mr-2" />
              <span className="font-medium">Job Description</span>
            </div>
            <div className="w-12 h-0.5 bg-gray-300"></div>
            <div className={`flex items-center ${step === 'results' ? 'text-blue-600' : 'text-gray-400'}`}>
              <Target className="w-5 h-5 mr-2" />
              <span className="font-medium">Analysis</span>
            </div>
            <div className="w-12 h-0.5 bg-gray-300"></div>
            <div className={`flex items-center ${step === 'interview' ? 'text-blue-600' : 'text-gray-400'}`}>
              <MessageSquare className="w-5 h-5 mr-2" />
              <span className="font-medium">Interview Prep</span>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
            <AlertCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Step 1: Upload Resume */}
        {step === 'upload' && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <Upload className="w-6 h-6 mr-3 text-blue-600" />
              Upload Your Resume
            </h2>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-400 transition-colors">
              <input
                type="file"
                accept=".txt,.pdf"
                onChange={handleFileUpload}
                className="hidden"
                id="resume-upload"
                disabled={loading}
              />
              <label htmlFor="resume-upload" className="cursor-pointer">
                {loading ? (
                  <Loader2 className="w-16 h-16 text-blue-600 mx-auto mb-4 animate-spin" />
                ) : (
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                )}
                <p className="text-lg font-medium text-gray-700 mb-2">
                  {loading ? 'Parsing resume...' : 'Click to upload resume'}
                </p>
                <p className="text-sm text-gray-500">Support for .txt and .pdf files</p>
              </label>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800 font-medium mb-2">💡 Agent 1: Resume Parser</p>
              <p className="text-sm text-blue-700">
                Extracts name, contact, experience, skills, education, and projects using AI-powered parsing.
              </p>
            </div>
          </div>
        )}

        {/* Step 2: Job Description */}
        {step === 'jd' && resumeData && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <CheckCircle className="w-6 h-6 mr-3 text-green-600" />
                Resume Parsed Successfully
              </h2>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Name</p>
                  <p className="font-medium">{resumeData.name}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Contact</p>
                  <p className="font-medium text-sm">{resumeData.contact.email}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg col-span-2">
                  <p className="text-sm text-gray-600 mb-1">Skills ({resumeData.skills.length})</p>
                  <p className="font-medium text-sm">{resumeData.skills.slice(0, 10).join(', ')}...</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <FileText className="w-6 h-6 mr-3 text-blue-600" />
                Paste Job Description
              </h2>
              
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the complete job description here..."
                className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={loading}
              />

              <div className="mt-6 p-4 bg-purple-50 rounded-lg mb-6">
                <p className="text-sm text-purple-800 font-medium mb-2">💡 Agents 2 & 3: JD Analyzer + ATS Scorer</p>
                <p className="text-sm text-purple-700">
                  Extracts required skills, analyzes match score, and generates optimization recommendations.
                </p>
              </div>

              <button
                onClick={handleAnalyzeJD}
                disabled={loading || !jobDescription.trim()}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Analyze & Score Resume
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Analysis Results */}
        {step === 'results' && analysis && (
          <div className="space-y-6">
            {/* ATS Score */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold flex items-center">
                  <Target className="w-6 h-6 mr-3 text-blue-600" />
                  ATS Score Analysis
                </h2>
                <div className="text-right">
                  <div className="text-4xl font-bold text-blue-600">{analysis.score.ats_score}</div>
                  <div className="text-sm text-gray-600">out of 100</div>
                </div>
              </div>

              <div className="mb-6">
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-purple-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${analysis.score.ats_score}%` }}
                  ></div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-700 mb-1">Matching Skills</p>
                  <p className="text-2xl font-bold text-green-800">{analysis.score.matching_skills.length}</p>
                </div>
                <div className="p-4 bg-red-50 rounded-lg">
                  <p className="text-sm text-red-700 mb-1">Missing Required</p>
                  <p className="text-2xl font-bold text-red-800">{analysis.score.missing_required_skills.length}</p>
                </div>
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <p className="text-sm text-yellow-700 mb-1">Keyword Density</p>
                  <p className="text-2xl font-bold text-yellow-800 capitalize">{analysis.score.keyword_density}</p>
                </div>
              </div>

              {/* Skills Breakdown */}
              <div className="space-y-4 mb-6">
                <div>
                  <p className="font-medium text-green-700 mb-2">✓ Matching Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {analysis.score.matching_skills.map((skill, idx) => (
                      <span key={idx} className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {analysis.score.missing_required_skills.length > 0 && (
                  <div>
                    <p className="font-medium text-red-700 mb-2">✗ Missing Required Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {analysis.score.missing_required_skills.map((skill, idx) => (
                        <span key={idx} className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Recommendations */}
              <div className="mb-6">
                <h3 className="font-bold text-lg mb-4">🎯 Recommendations</h3>
                <div className="space-y-3">
                  {analysis.score.recommendations.map((rec, idx) => (
                    <div key={idx} className={`p-4 rounded-lg border-l-4 ${
                      rec.priority === 'high' ? 'bg-red-50 border-red-500' :
                      rec.priority === 'medium' ? 'bg-yellow-50 border-yellow-500' :
                      'bg-blue-50 border-blue-500'
                    }`}>
                      <div className="flex items-start">
                        <span className={`px-2 py-1 rounded text-xs font-bold mr-3 ${
                          rec.priority === 'high' ? 'bg-red-200 text-red-800' :
                          rec.priority === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                          'bg-blue-200 text-blue-800'
                        }`}>
                          {rec.priority.toUpperCase()}
                        </span>
                        <div className="flex-1">
                          <p className="font-medium mb-1">{rec.suggestion}</p>
                          {rec.example && (
                            <p className="text-sm text-gray-600 italic">Example: {rec.example}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Optimized Bullets */}
              {analysis.score.optimized_bullets.length > 0 && (
                <div>
                  <h3 className="font-bold text-lg mb-4">✨ Optimized Bullet Points</h3>
                  <div className="space-y-4">
                    {analysis.score.optimized_bullets.map((opt, idx) => (
                      <div key={idx} className="p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600 mb-2">Original:</p>
                        <p className="mb-3 text-gray-700">{opt.original}</p>
                        <p className="text-sm text-green-600 font-medium mb-2">Improved:</p>
                        <p className="mb-2 text-gray-900 font-medium">{opt.improved}</p>
                        <p className="text-xs text-gray-500 italic">💡 {opt.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-4 mt-6">
                <button
                  onClick={handleExport}
                  className="flex-1 bg-gray-600 text-white py-3 rounded-lg font-medium hover:bg-gray-700 flex items-center justify-center"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Export Optimized Resume
                </button>
                <button
                  onClick={handleGenerateInterview}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <MessageSquare className="w-5 h-5 mr-2" />
                      Generate Interview Prep
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Interview Preparation */}
        {step === 'interview' && interviewPrep && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <MessageSquare className="w-6 h-6 mr-3 text-purple-600" />
                Interview Preparation
              </h2>

              {/* Behavioral Questions */}
              <div className="mb-8">
                <h3 className="text-xl font-bold mb-4 text-blue-600">📋 Behavioral Questions (STAR Format)</h3>
                <div className="space-y-6">
                  {interviewPrep.behavioral_questions.map((q, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <p className="font-bold text-lg mb-4">{q.question}</p>
                      
                      <div className="space-y-3 mb-4">
                        <div className="p-3 bg-blue-50 rounded">
                          <span className="font-bold text-blue-700">Situation:</span>
                          <p className="text-gray-700 mt-1">{q.star_answer.situation}</p>
                        </div>
                        <div className="p-3 bg-green-50 rounded">
                          <span className="font-bold text-green-700">Task:</span>
                          <p className="text-gray-700 mt-1">{q.star_answer.task}</p>
                        </div>
                        <div className="p-3 bg-purple-50 rounded">
                          <span className="font-bold text-purple-700">Action:</span>
                          <p className="text-gray-700 mt-1">{q.star_answer.action}</p>
                        </div>
                        <div className="p-3 bg-yellow-50 rounded">
                          <span className="font-bold text-yellow-700">Result:</span>
                          <p className="text-gray-700 mt-1">{q.star_answer.result}</p>
                        </div>
                      </div>

                      {q.tips && q.tips.length > 0 && (
                        <div className="p-3 bg-gray-50 rounded">
                          <p className="font-bold text-gray-700 mb-2">💡 Tips:</p>
                          <ul className="list-disc list-inside space-y-1">
                            {q.tips.map((tip, tidx) => (
                              <li key={tidx} className="text-sm text-gray-600">{tip}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Questions */}
              {interviewPrep.technical_questions && interviewPrep.technical_questions.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-bold mb-4 text-green-600">💻 Technical Questions</h3>
                  <div className="space-y-4">
                    {interviewPrep.technical_questions.map((q, idx) => (
                      <div key={idx} className="border border-gray-200 rounded-lg p-6">
                        <p className="font-bold text-lg mb-3">{q.question}</p>
                        <div className="mb-3">
                          <p className="font-medium text-gray-700 mb-2">Key Points:</p>
                          <ul className="list-disc list-inside space-y-1">
                            {q.key_points.map((point, pidx) => (
                              <li key={pidx} className="text-gray-600">{point}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-3 bg-green-50 rounded">
                          <p className="font-medium text-green-700 mb-1">Example Answer:</p>
                          <p className="text-gray-700 text-sm">{q.example_answer}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Questions to Ask */}
              {interviewPrep.questions_to_ask && interviewPrep.questions_to_ask.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold mb-4 text-purple-600">❓ Questions to Ask Interviewer</h3>
                  <div className="bg-purple-50 rounded-lg p-6">
                    <ul className="space-y-2">
                      {interviewPrep.questions_to_ask.map((q, idx) => (
                        <li key={idx} className="flex items-start">
                          <span className="text-purple-600 mr-2">•</span