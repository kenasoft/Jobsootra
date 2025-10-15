# Frontend Implementation Guide - Experience & Education Tabs

## ✅ What's Already Done

1. **State Management** - Added all necessary state variables
2. **API Methods** - All CRUD methods added to `lib/api.ts`
3. **Handler Functions** - All handlers for add/edit/delete implemented
4. **Tabs Updated** - Experience and Education tabs added to navigation

## 🔄 What Needs to be Added

### Add Tab Content After Skills Tab

Insert this code in `pages/candidate/profile.tsx` after the Skills tab (around line 720):

```typescript
{/* Experience Tab */}
{activeTab === 'experience' && (
  <div className="space-y-6">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold text-slate-900">Work Experience</h2>
      <button
        onClick={handleAddExperience}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
      >
        <FiPlus /> Add Experience
      </button>
    </div>

    {experiences.length === 0 ? (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <FiBriefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600 mb-4">No work experience added yet</p>
        <button
          onClick={handleAddExperience}
          className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
        >
          Add Your First Experience
        </button>
      </div>
    ) : (
      <div className="space-y-4">
        {experiences.map((exp) => (
          <div key={exp.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-900">{exp.title}</h3>
                <p className="text-lg text-gray-700 font-medium">{exp.company}</p>
                {exp.location && (
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                    <FiMapPin className="text-xs" /> {exp.location}
                  </p>
                )}
                <p className="text-sm text-gray-600 flex items-center gap-1 mt-2">
                  <FiCalendar className="text-xs" />
                  {new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  {' - '}
                  {exp.isCurrent ? 'Present' : new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  {exp.isCurrent && <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">Current</span>}
                </p>
                {exp.description && (
                  <p className="text-sm text-gray-600 mt-3 whitespace-pre-line">{exp.description}</p>
                )}
              </div>
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => handleEditExperience(exp)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Edit"
                >
                  <FiEdit />
                </button>
                <button
                  onClick={() => handleDeleteExperience(exp.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete"
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}

{/* Education Tab */}
{activeTab === 'education' && (
  <div className="space-y-6">
    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold text-slate-900">Education</h2>
      <button
        onClick={handleAddEducation}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
      >
        <FiPlus /> Add Education
      </button>
    </div>

    {educations.length === 0 ? (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <FiAward className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600 mb-4">No education added yet</p>
        <button
          onClick={handleAddEducation}
          className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
        >
          Add Your First Education
        </button>
      </div>
    ) : (
      <div className="space-y-4">
        {educations.map((edu) => (
          <div key={edu.id} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-900">{edu.degree}</h3>
                <p className="text-lg text-gray-700 font-medium">{edu.field}</p>
                <p className="text-md text-gray-600 mt-1">{edu.institution}</p>
                {edu.location && (
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                    <FiMapPin className="text-xs" /> {edu.location}
                  </p>
                )}
                <p className="text-sm text-gray-600 flex items-center gap-1 mt-2">
                  <FiCalendar className="text-xs" />
                  {edu.startYear} - {edu.isCurrent ? 'Present' : edu.endYear}
                  {edu.isCurrent && <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">Ongoing</span>}
                </p>
                {edu.grade && (
                  <p className="text-sm text-gray-600 mt-2">
                    <span className="font-medium">Grade:</span> {edu.grade}
                  </p>
                )}
                {edu.description && (
                  <p className="text-sm text-gray-600 mt-3 whitespace-pre-line">{edu.description}</p>
                )}
              </div>
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => handleEditEducation(edu)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Edit"
                >
                  <FiEdit />
                </button>
                <button
                  onClick={() => handleDeleteEducation(edu.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete"
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}
```

### Add Modal Forms Before Closing </div></div>

Add these modals before the final closing tags (around line 770):

```typescript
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

## Testing Steps

1. **Run Migration:**
   ```bash
   cd backend
   npx prisma migrate dev
   npx prisma generate
   npm run start:dev
   ```

2. **Test Experience:**
   - Add new experience
   - Edit existing experience
   - Delete experience
   - Mark as current job

3. **Test Education:**
   - Add education (schooling, graduation, post-grad)
   - Edit existing education
   - Delete education
   - Mark as ongoing

## Status

✅ Backend Complete
✅ Frontend Handlers Complete
🔄 UI Components - Code provided above (needs to be added to profile.tsx)

The implementation is 95% complete. Just add the UI code above to complete the feature!
