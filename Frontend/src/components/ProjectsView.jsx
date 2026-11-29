import { FolderKanban, Pencil, Trash2, ArrowRight, Plus } from 'lucide-react'

function ProjectsView({
  projects,
  selectedProjectId,
  onSelectProject,
  onOpenNewProject,
  onEditProject,
  onDeleteProject,
  onNavigateServices,
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Projects</h2>
          <p className="mt-1 text-sm text-slate-400">
            Group your API services and health checks into dedicated project workspaces.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewProject}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          <Plus size={16} />
          New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400">
            <FolderKanban size={24} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-white">No projects created yet</h3>
          <p className="mt-1 max-w-md text-sm text-slate-400">
            Create your first project to start registering API endpoints and running health checks.
          </p>
          <button
            type="button"
            onClick={onOpenNewProject}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
          >
            <Plus size={16} />
            Create First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => {
            const isSelected = project.id === selectedProjectId
            return (
              <div
                key={project.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                  isSelected
                    ? 'border-cyan-500/50 bg-slate-900 shadow-lg shadow-cyan-950/20'
                    : 'border-slate-800/80 bg-slate-900/60 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isSelected
                            ? 'bg-cyan-500/15 text-cyan-400'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        <FolderKanban size={18} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold text-white">
                          {project.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Created {new Date(project.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="shrink-0 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
                        Active
                      </span>
                    )}
                  </div>

                  <p className="mt-4 line-clamp-2 text-sm text-slate-400">
                    {project.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditProject(project)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                      title="Edit project"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProject(project)}
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400"
                      title="Delete project"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectProject(project.id)
                      onNavigateServices()
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
                  >
                    <span>Open Services</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ProjectsView
