import { useState } from 'react';
import { Container } from 'react-bootstrap';
import { AppNavbar, type ActiveTab } from './components/AppNavbar';
import { ProjectsView } from './components/ProjectsView';
import { TasksView } from './components/TasksView';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('projects');

  return (
    <>
      <AppNavbar activeTab={activeTab} onSelectTab={setActiveTab} />
      <Container className="pb-5">
        {activeTab === 'projects' ? <ProjectsView /> : <TasksView />}
      </Container>
    </>
  );
}

export default App;
