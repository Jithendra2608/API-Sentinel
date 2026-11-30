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
          <h2 className="text-2xl font-bold tracking-tight text-neutral-950">Projects</h2>
          <p className="mt-1 text-sm text-neutral-500">
            Group your API services and health checks into dedicated project workspaces.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenNewProject}
          className="inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-800"
        >
          <Plus size={16} />
          New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-950">
            <FolderKanban size={24} />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-neutral-950">No projects created yet</h3>
          <p className="mt-1 max-w-md text-sm text-neutral-500">
            Create your first project to start registering API endpoints and running health checks.
          </p>
          <button
            type="button"
            onClick={onOpenNewProject}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-neutral-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-800"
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
                    ? 'border-neutral-950 bg-white shadow-sm'
                    : 'border-neutral-200 bg-white hover:border-neutral-300'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isSelected
                            ? 'bg-neutral-950 text-white'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}
                      >
                        <FolderKanban size={18} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold text-neutral-950">
                          {project.name}
                        </h3>
                        <p className="text-xs text-neutral-400">
                          Created {new Date(project.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="shrink-0 rounded-full bg-neutral-950 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        Active
                      </span>
                    )}
                  </div>

                  <p className="mt-4 line-clamp-2 text-sm text-neutral-600">
                    {project.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-neutral-100 pt-4">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEditProject(project)}
                      className="rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950"
                      title="Edit project"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProject(project)}
                      className="rounded-lg p-2 text-neutral-500 transition hover:bg-rose-50 hover:text-rose-600"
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
                    className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-900 transition hover:bg-neutral-200"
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
