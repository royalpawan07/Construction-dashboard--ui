export default function ProjectDashboard({ project }) {
    return (
        <div>
            <h2>{project?.name || 'No Project Selected'}</h2>
            <div>Dashboard content coming here</div>
        </div>
    );
}