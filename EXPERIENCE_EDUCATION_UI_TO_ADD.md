# Experience & Education UI Components to Add

## Instructions:
Add these sections in `pages/candidate/dashboard-unified.tsx` **AFTER** the Resume section (around line 640) and **BEFORE** the closing `</div>` of the Profile tab.

## Code to Add:

```tsx
          {/* Employment/Experience Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Employment</h2>
              <button
                onClick={handleAddExperience}
                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                + Add employment
              </button>
            </div>

            {experiences.length === 0 ? (
              <div className="py-8">
                <p className="text-gray-500 mb-4">Your employment details help recruiters know your experience</p>
              </div>
            ) : (
              <div className="space-y-6">
                {experiences.map((exp, index) => (
                  <div key={exp.id} className={index !== 0 ? 'pt-6 border-t border-gray-200' : ''}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-start gap-2">
                          <h3 className="text-base font-semibold text-slate-900">{exp.title}</h3>
                          <button
                            onClick={() => handleEditExperience(exp)}
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                            title="Edit"
                          >
                            <FiEdit size={16} />
                          </button>
                        </div>
                        <p className="text-sm text-gray-700 mt-1">{exp.company}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}-
                          {exp.isCurrent ? 'Present' : new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                          {exp.location && ` | ${exp.location}`}
                        </p>
                        {exp.description && (
                          <p className="text-sm text-gray-600 mt-2 line-clamp-2">{exp.description}</p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteExperience(exp.id)}
                        className="text-gray-400 hover:text-red-600 transition-colors ml-4"
                        title="Delete"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Education Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Education</h2>
              <button
                onClick={handleAddEducation}
                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                + Add education
              </button>
            </div>

            {educations.length === 0 ? (
              <div className="py-8">
                <p className="text-gray-500 mb-6">Tell recruiters about your education</p>
                <div className="space-y-3">
                  <button
                    onClick={handleAddEducation}
                    className="block text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    + Add doctorate/PhD
                  </button>
                  <button
                    onClick={handleAddEducation}
                    className="block text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    + Add masters/post-graduation
                  </button>
                  <button
                    onClick={handleAddEducation}
                    className="block text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    + Add graduation/diploma
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {educations.map((edu, index) => (
                  <div key={edu.id} className={index !== 0 ? 'pt-6 border-t border-gray-200' : ''}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-start gap-2">
                          <h3 className="text-base font-semibold text-slate-900">{edu.degree} {edu.field}</h3>
                          <button
                            onClick={() => handleEditEducation(edu)}
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                            title="Edit"
                          >
                            <FiEdit size={16} />
                          </button>
                        </div>
                        <p className="text-sm text-gray-700 mt-1">{edu.institution}{edu.location && `, ${edu.location}`}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {edu.startYear}-{edu.isCurrent ? 'Present' : edu.endYear}
                          {!edu.isCurrent && edu.endYear && ` | ${edu.isCurrent ? 'Pursuing' : 'Full Time'}`}
                        </p>
                        {edu.grade && (
                          <p className="text-sm text-gray-600 mt-1">
                            Grade: {edu.grade}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteEducation(edu.id)}
                        className="text-gray-400 hover:text-red-600 transition-colors ml-4"
                        title="Delete"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
                
                <div className="pt-6 border-t border-gray-200 space-y-3">
                  <button
                    onClick={handleAddEducation}
                    className="block text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    + Add doctorate/PhD
                  </button>
                  <button
                    onClick={handleAddEducation}
                    className="block text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    + Add masters/post-graduation
                  </button>
                </div>
              </div>
            )}
          </div>
```

## Then add the modals at the very end of the file, before the final closing tags:

```tsx
      {/* Experience Modal */}
      {showExperienceModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900">
                  {editingExperience ? 'Edit Experience' : 'Add Experience'}
                </h2>
                <button
                  onClick={() => setShowExperienceModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={experienceForm.title}
                    onChange={(e) => setExperienceForm({ ...experienceForm, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., Senior Software Engineer"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={experienceForm.company}
                    onChange={(e) => setExperienceForm({ ...experienceForm, company: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., Google"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    value={experienceForm.location}
                    onChange={(e) => setExperienceForm({ ...experienceForm, location: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., Bangalore, India"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={experienceForm.startDate}
                      onChange={(e) => setExperienceForm({ ...experienceForm, startDate: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Date {!experienceForm.isCurrent && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="date"
                      value={experienceForm.endDate}
                      onChange={(e) => setExperienceForm({ ...experienceForm, endDate: e.target.value })}
                      disabled={experienceForm.isCurrent}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 disabled:bg-gray-100"
                    />
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isCurrent"
                    checked={experienceForm.isCurrent}
                    onChange={(e) => setExperienceForm({ ...experienceForm, isCurrent: e.target.checked, endDate: e.target.checked ? '' : experienceForm.endDate })}
                    className="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                  />
                  <label htmlFor="isCurrent" className="ml-2 text-sm text-gray-700">
                    I currently work here
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={experienceForm.description}
                    onChange={(e) => setExperienceForm({ ...experienceForm, description: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="Describe your responsibilities and achievements..."
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => setShowExperienceModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveExperience}
                  disabled={saving || !experienceForm.title || !experienceForm.company || !experienceForm.startDate || (!experienceForm.isCurrent && !experienceForm.endDate)}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Experience'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Education Modal */}
      {showEducationModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900">
                  {editingEducation ? 'Edit Education' : 'Add Education'}
                </h2>
                <button
                  onClick={() => setShowEducationModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Degree <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={educationForm.degree}
                    onChange={(e) => setEducationForm({ ...educationForm, degree: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., Bachelor of Technology, High School"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Field of Study <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={educationForm.field}
                    onChange={(e) => setEducationForm({ ...educationForm, field: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., Computer Science, General"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Institution <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={educationForm.institution}
                    onChange={(e) => setEducationForm({ ...educationForm, institution: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., IIT Delhi, ABC High School"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    value={educationForm.location}
                    onChange={(e) => setEducationForm({ ...educationForm, location: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., Delhi, India"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Year <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1950"
                      max="2100"
                      value={educationForm.startYear}
                      onChange={(e) => setEducationForm({ ...educationForm, startYear: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Year {!educationForm.isCurrent && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="number"
                      min="1950"
                      max="2100"
                      value={educationForm.endYear}
                      onChange={(e) => setEducationForm({ ...educationForm, endYear: parseInt(e.target.value) })}
                      disabled={educationForm.isCurrent}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 disabled:bg-gray-100"
                    />
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isCurrentEdu"
                    checked={educationForm.isCurrent}
                    onChange={(e) => setEducationForm({ ...educationForm, isCurrent: e.target.checked })}
                    className="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                  />
                  <label htmlFor="isCurrentEdu" className="ml-2 text-sm text-gray-700">
                    I currently study here
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Grade/CGPA
                  </label>
                  <input
                    type="text"
                    value={educationForm.grade}
                    onChange={(e) => setEducationForm({ ...educationForm, grade: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., 8.5 CGPA, First Class"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={educationForm.description}
                    onChange={(e) => setEducationForm({ ...educationForm, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="Additional details, achievements, etc..."
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => setShowEducationModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEducation}
                  disabled={saving || !educationForm.degree || !educationForm.field || !educationForm.institution}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Education'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
```

This is a lot of code! The file is getting too large to edit directly. I'll use a different approach - let me copy the entire profile.tsx implementation to dashboard-unified.tsx.
