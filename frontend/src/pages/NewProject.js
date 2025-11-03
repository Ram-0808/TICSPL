import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import { ArrowLeft, Send, Upload, X, FileText } from 'lucide-react';

const NewProject = () => {
  const navigate = useNavigate();
  const { token, API } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    sector: '',
    description: '',
    location: '',
    investment_size: ''
  });

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const newDocs = files.map(file => ({
      file,
      name: file.name,
      size: file.size,
      id: Math.random().toString(36).substr(2, 9)
    }));
    setDocuments(prev => [...prev, ...newDocs]);
  };

  const removeDocument = (docId) => {
    setDocuments(prev => prev.filter(doc => doc.id !== docId));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // First create the project
      const response = await axios.post(
        `${API}/projects`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const projectId = response.data.id;

      // Upload documents if any
      if (documents.length > 0) {
        for (const doc of documents) {
          const formData = new FormData();
          formData.append('file', doc.file);
          formData.append('title', `${doc.name} - Project Document`);
          formData.append('description', `Document for project: ${response.data.title}`);
          formData.append('visibility', 'CUSTOM_LIST');
          formData.append('allowed_user_ids', response.data.user_id);

          try {
            await axios.post(`${API}/documents`, formData, {
              headers: { 
                Authorization: `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
              }
            });
            
            // Notify admins about project document upload
            try {
              await axios.post(`${API}/notifications/project-document`, {
                project_id: projectId,
                project_title: response.data.title,
                document_name: doc.name
              }, {
                headers: { Authorization: `Bearer ${token}` }
              });
            } catch (notifError) {
              console.error('Failed to send notification:', notifError);
            }
          } catch (docError) {
            console.error('Failed to upload document:', doc.name, docError);
            toast.error(`Failed to upload ${doc.name}`);
          }
        }
      }

      toast.success('Project submitted successfully!');
      navigate(`/projects/${projectId}`);
    } catch (error) {
      console.error('Failed to submit project', error);
      toast.error(error.response?.data?.detail || 'Failed to submit project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button variant="ghost" onClick={() => navigate('/projects')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Projects
        </Button>

        <Card>
          <CardHeader>
            <CardTitle data-testid="new-project-title">Submit New Project</CardTitle>
            <CardDescription>
              Tell us about your project and our team will review it
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Project Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  data-testid="project-title-input"
                />
              </div>

              <div>
                <Label htmlFor="sector">Sector/Industry *</Label>
                <Input
                  id="sector"
                  placeholder="e.g., Manufacturing, Technology, Healthcare"
                  value={formData.sector}
                  onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                  required
                  data-testid="project-sector-input"
                />
              </div>

              <div>
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  placeholder="City, State, Country"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                  data-testid="project-location-input"
                />
              </div>

              <div>
                <Label htmlFor="investment_size">Estimated Investment Size</Label>
                <Input
                  id="investment_size"
                  placeholder="e.g., $100k - $500k"
                  value={formData.investment_size}
                  onChange={(e) => setFormData({ ...formData, investment_size: e.target.value })}
                  data-testid="project-investment-input"
                />
              </div>

              <div>
                <Label htmlFor="description">Project Description *</Label>
                <Textarea
                  id="description"
                  rows={6}
                  placeholder="Provide detailed information about your project, goals, requirements, and timeline"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  data-testid="project-description-input"
                />
              </div>

              {/* Document Upload Section */}
              <div>
                <Label>Project Documents</Label>
                <div className="mt-2 space-y-3">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 mb-2">
                      Upload project documents (PDF, DOC, XLS, etc.)
                    </p>
                    <Input
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png"
                      onChange={handleFileChange}
                      className="hidden"
                      id="document-upload"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={() => document.getElementById('document-upload').click()}
                    >
                      Choose Files
                    </Button>
                  </div>

                  {/* Document List */}
                  {documents.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700">
                        Selected Documents ({documents.length})
                      </p>
                      {documents.map(doc => (
                        <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <FileText className="w-5 h-5 text-blue-500" />
                            <div>
                              <p className="text-sm font-medium text-gray-900">{doc.name}</p>
                              <p className="text-xs text-gray-500">{formatFileSize(doc.size)}</p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeDocument(doc.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading} data-testid="submit-project-btn">
                <Send className="w-4 h-4 mr-2" />
                {loading ? 'Submitting...' : 'Submit Project'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default NewProject;