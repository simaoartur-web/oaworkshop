import fs from 'node:fs';
import path from 'node:path';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../app/App';
import { WorkspaceSessionProvider } from '../app/WorkspaceSessionContext';
import { DEMO_USERS } from '../data/fixtures';
import {
  clearAllSessionModels,
  clearSessionModelForProject,
  createMinimalValidGlbBytes,
  DEMO_MODEL_CATALOG,
  EMBEDDED_DEMO_GLTF_JSON,
  resolveProjectModelById,
  resolveProjectModelState,
  selectSessionModelFile,
  validateGlbHeaderBytes,
  validateModelFileSelection,
} from '../data/modelAssetRepository';
import { MAX_MODEL_FILE_SIZE_BYTES } from '../data/modelAssetTypes';
import {
  addProjectFileReference,
  archiveProject,
  clearProjectLibraryLocalState,
  createProject,
  getProjectById,
} from '../data/projectLibraryRepository';
import {
  persistDemoSessionForUser,
  resetDemoWorkspaceState,
} from '../data/sessionRepository';
import {
  DEFAULT_MAX_MODEL_FILE_SIZE_BYTES,
  findDemoModelForProject,
} from '../features/model-viewer/demoModels';
import { detectWebGLSupport } from '../features/model-viewer/glbInspector';
import * as glbInspectorModule from '../features/model-viewer/glbInspector';
import { MemoryRouter } from 'react-router-dom';

const PAVILION_GLB_PATH = path.resolve(
  process.cwd(),
  'public/assets/models/oa-ponta-vermelha-pavilion-demo.glb',
);
const COSTA_GLB_PATH = path.resolve(
  process.cwd(),
  'public/assets/models/oa-costa-terraces-massing-demo.glb',
);

const pavilionBytes = fs.readFileSync(PAVILION_GLB_PATH);
const costaBytes = fs.readFileSync(COSTA_GLB_PATH);

function toArrayBuffer(buf: Buffer): ArrayBuffer {
  const copy = new Uint8Array(buf.byteLength);
  copy.set(buf);
  return copy.buffer;
}

function renderWorkspaceAt(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <WorkspaceSessionProvider>
        <AppRoutes />
      </WorkspaceSessionProvider>
    </MemoryRouter>,
  );
}

function createValidGlbFile(fileName = 'estudo-sessao-valido.glb'): File {
  const bytes = createMinimalValidGlbBytes();
  return new File([bytes], fileName, { type: 'model/gltf-binary' });
}

describe('Phase 04 · Integrated 3D Model Engine + Real WebGL Viewer (Agents A+B)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetDemoWorkspaceState();
    clearProjectLibraryLocalState();
    clearAllSessionModels();

    vi.spyOn(glbInspectorModule, 'detectWebGLSupport').mockReturnValue(true);
    void detectWebGLSupport;

    const originalFetch = globalThis.fetch;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;
      if (url.startsWith('data:')) {
        return originalFetch(input, init);
      }
      if (url.includes('oa-ponta-vermelha-pavilion-demo.glb')) {
        return new Response(toArrayBuffer(pavilionBytes), {
          status: 200,
          headers: { 'Content-Type': 'model/gltf-binary' },
        });
      }
      if (url.includes('oa-costa-terraces-massing-demo.glb')) {
        return new Response(toArrayBuffer(costaBytes), {
          status: 200,
          headers: { 'Content-Type': 'model/gltf-binary' },
        });
      }
      return new Response('Not found', { status: 404 });
    });
  });

  afterEach(() => {
    clearAllSessionModels();
    vi.restoreAllMocks();
  });

  it('distinguishes Category A (document-reference .skp & metadata-only .glb), Category B (fictive demo-asset), and Category C (session-file)', async () => {
    const actor = DEMO_USERS[1]; // Sofia Mbanza (Architect)

    // 1. Seed project OA-26-101 has a Category B demo-asset (.glb + .gltf) AND a Category A .skp reference
    const { project: proj101, resolution: res101 } =
      resolveProjectModelById('sd-proj-oa-26-101');
    expect(proj101).not.toBeNull();
    expect(res101).not.toBeNull();
    expect(res101!.hasLoadableModel).toBe(true);
    expect(res101!.origin).toBe('demo-asset');
    expect(res101!.category).toBe('demo-asset');
    expect(res101!.format).toBe('glb');
    expect(res101!.isFictiveStudy).toBe(true);
    expect(res101!.fictiveDisclaimer?.pt).toMatch(/Estudo volumétrico fictício/i);
    expect(res101!.skpReferences.length).toBeGreaterThanOrEqual(1);
    expect(res101!.skpReferences[0].category).toBe('document-reference');
    expect(res101!.skpReferences[0].isLoadableBinaryPresent).toBe(false);
    expect(res101!.skpReferences[0].availabilityStatus).toBe('unsupported-skp');

    // 2. Seed project OA-26-112 resolves a complete self-contained .gltf 2.0 demo-asset
    const { resolution: res112 } = resolveProjectModelById('sd-proj-oa-26-112');
    expect(res112!.hasLoadableModel).toBe(true);
    expect(res112!.origin).toBe('demo-asset');
    expect(res112!.format).toBe('gltf');
    expect(res112!.activeDemoAsset?.embeddedGltfJson).toBe(
      EMBEDDED_DEMO_GLTF_JSON,
    );

    // 3. Adding a .glb file reference in the Dossier on a newly created project produces ONLY a metadata-only document reference (never a fake loadable binary)
    const created = createProject(
      {
        titlePt: 'Pavilhão Sem Binário Demo',
        subtitlePt: 'Verifica distinção entre metadado .glb e modelo carregável.',
        departmentId: 'architecture',
        disciplinePt: 'Arquitectura',
        studioBase: 'Maputo',
        phasePt: 'Estudo Prévio',
        projectStatus: 'concept',
        leadUserId: actor.id,
        nextMilestoneTitlePt: 'Entrega de maquete',
        nextMilestoneDateIso: '2026-12-15',
      },
      actor,
    );

    addProjectFileReference(
      created.identity.id,
      {
        fileName: 'referencia-apenas-metadados.glb',
        kind: 'model_3d',
        versionLabel: 'v01',
        notePt: 'Apenas registo documental no dossier.',
      },
      actor,
    );

    const updatedCreated = getProjectById(created.identity.id)!;
    const resCreated = resolveProjectModelState(updatedCreated);
    expect(resCreated.hasLoadableModel).toBe(false);
    expect(resCreated.url).toBeNull();
    expect(resCreated.origin).toBe('document-reference');
    expect(resCreated.availabilityStatus).toBe('metadata-only');
    expect(resCreated.metadataOnly3DReferences).toHaveLength(1);
    expect(
      resCreated.metadataOnly3DReferences[0].isLoadableBinaryPresent,
    ).toBe(false);
  });

  it('validates .skp, unsupported extensions, empty files, oversized files (> 50 MB), invalid .glb headers, and .gltf manifests', async () => {
    // 1. Native .skp is rejected for direct WebGL loading with clear non-converter guidance
    const skpFile = new File(['SketchUp Model'], 'bloco-central.skp', {
      type: 'application/octet-stream',
    });
    const skpResult = await validateModelFileSelection(skpFile);
    expect(skpResult.ok).toBe(false);
    if (!skpResult.ok) {
      expect(skpResult.errorCode).toBe('NATIVE_SKP_UNSUPPORTED');
      expect(skpResult.message.pt).toMatch(/sem conversão automática/i);
    }

    // 2. Unsupported extension (.dwg / .obj)
    const dwgFile = new File(['AC1032'], 'planta-piso-0.dwg', {
      type: 'application/acad',
    });
    const dwgResult = await validateModelFileSelection(dwgFile);
    expect(dwgResult.ok).toBe(false);
    if (!dwgResult.ok) {
      expect(dwgResult.errorCode).toBe('UNSUPPORTED_EXTENSION');
    }

    // 3. Empty file (0 B)
    const emptyGlb = new File([], 'vazio.glb', { type: 'model/gltf-binary' });
    const emptyResult = await validateModelFileSelection(emptyGlb);
    expect(emptyResult.ok).toBe(false);
    if (!emptyResult.ok) {
      expect(emptyResult.errorCode).toBe('EMPTY_FILE');
    }

    // 4. Oversized file (> 50 MB)
    const oversizedMock = {
      name: 'cidade-inteira-pesada.glb',
      size: MAX_MODEL_FILE_SIZE_BYTES + 1024,
      slice: () => new Blob([]),
      text: async () => '',
      arrayBuffer: async () => new ArrayBuffer(0),
    };
    const oversizedResult = await validateModelFileSelection(oversizedMock);
    expect(oversizedResult.ok).toBe(false);
    if (!oversizedResult.ok) {
      expect(oversizedResult.errorCode).toBe('FILE_TOO_LARGE');
      expect(oversizedResult.message.pt).toMatch(/50 MB/);
    }

    // 5. Invalid .glb binary header (text disguised as .glb)
    const fakeGlb = new File(['NOT_A_VALID_GLB_HEADER_12345'], 'falso.glb', {
      type: 'model/gltf-binary',
    });
    const fakeGlbResult = await validateModelFileSelection(fakeGlb);
    expect(fakeGlbResult.ok).toBe(false);
    if (!fakeGlbResult.ok) {
      expect(fakeGlbResult.errorCode).toBe('INVALID_GLB_HEADER');
    }

    // 6. Valid binary .glb passes
    const validGlb = createValidGlbFile('maquete-valida.glb');
    const validGlbResult = await validateModelFileSelection(validGlb);
    expect(validGlbResult.ok).toBe(true);

    // 7. Incomplete .gltf referencing external .bin without embedded data: URI is rejected honestly
    const incompleteGltf = new File(
      [
        JSON.stringify({
          asset: { version: '2.0' },
          scenes: [{ nodes: [0] }],
          nodes: [{ name: 'Root' }],
          buffers: [{ byteLength: 1024, uri: 'geometria-externa.bin' }],
        }),
      ],
      'incompleto.gltf',
      { type: 'model/gltf+json' },
    );
    const incompleteGltfResult =
      await validateModelFileSelection(incompleteGltf);
    expect(incompleteGltfResult.ok).toBe(false);
    if (!incompleteGltfResult.ok) {
      expect(incompleteGltfResult.errorCode).toBe(
        'GLTF_EXTERNAL_RESOURCES_MISSING',
      );
      expect(incompleteGltfResult.missingExternalResources).toContain(
        'geometria-externa.bin',
      );
    }

    // 8. Complete self-contained .gltf 2.0 with embedded data: URI passes
    const completeGltf = new File(
      [EMBEDDED_DEMO_GLTF_JSON],
      'estudo-completo.gltf',
      { type: 'model/gltf+json' },
    );
    const completeGltfResult = await validateModelFileSelection(completeGltf);
    expect(completeGltfResult.ok).toBe(true);
  });

  it('manages temporary session ObjectURLs, revokes on replacement/clear/global reset, and never persists blob: URLs in localStorage', async () => {
    const createUrlSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockImplementationOnce(() => 'blob:oa-test-session-url-1')
      .mockImplementationOnce(() => 'blob:oa-test-session-url-2');
    const revokeUrlSpy = vi
      .spyOn(URL, 'revokeObjectURL')
      .mockImplementation(() => {});

    const firstFile = createValidGlbFile('primeiro-estudo.glb');
    const res1 = await selectSessionModelFile('sd-proj-oa-26-101', firstFile);
    expect(res1.ok).toBe(true);
    expect(createUrlSpy).toHaveBeenCalledTimes(1);

    // Verify no localStorage key contains "blob:"
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i)!;
      expect(window.localStorage.getItem(key)).not.toContain('blob:');
    }

    // Selecting a second file for the same project revokes the first ObjectURL immediately
    const secondFile = createValidGlbFile('segundo-estudo.glb');
    const res2 = await selectSessionModelFile('sd-proj-oa-26-101', secondFile);
    expect(res2.ok).toBe(true);
    expect(revokeUrlSpy).toHaveBeenCalledWith('blob:oa-test-session-url-1');

    // Clearing the session model revokes the second ObjectURL
    const cleared = clearSessionModelForProject('sd-proj-oa-26-101');
    expect(cleared).toBe(true);
    expect(revokeUrlSpy).toHaveBeenCalledWith('blob:oa-test-session-url-2');

    // Global reset also revokes any active session ObjectURLs
    createUrlSpy.mockImplementationOnce(() => 'blob:oa-test-session-url-3');
    await selectSessionModelFile('sd-proj-oa-26-108', firstFile);
    clearProjectLibraryLocalState();
    expect(revokeUrlSpy).toHaveBeenCalledWith('blob:oa-test-session-url-3');
  });

  it('renders /workspace/projects/:id/model with 404 protection, archived preservation, private state, file selection, and Dossier navigation', async () => {
    const user = userEvent.setup();
    const actor = DEMO_USERS[1]; // Sofia Mbanza
    persistDemoSessionForUser(actor);

    // 1. Non-existent project ID -> honest 404
    const notFoundView = renderWorkspaceAt(
      '/workspace/projects/id-inexistente-999/model',
    );
    expect(
      await screen.findByRole('heading', {
        name: /Projecto não encontrado para pré-visualização 3D/i,
      }),
    ).toBeInTheDocument();
    notFoundView.unmount();

    // 2. Archived project preserves references & privacy without losing history
    archiveProject('sd-proj-oa-26-108', actor);
    const archivedView = renderWorkspaceAt(
      '/workspace/projects/sd-proj-oa-26-108/model',
    );
    expect(
      await screen.findByTestId('model-engine-archived-banner'),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('model-engine-privacy-badge'),
    ).toHaveTextContent(/Privado por omissão/i);
    expect(
      screen.getByText('oa-26-108-study-model.skp'),
    ).toBeInTheDocument();
    archivedView.unmount();

    // 3. Active project OA-26-101: loads real .glb via GLTFLoader, reaches loadState=ready only after GLTFLoader completes, switches .glb <-> .gltf demo study, selects & clears local session .glb, and returns to Dossier
    renderWorkspaceAt('/workspace/projects/sd-proj-oa-26-101/model');
    expect(
      await screen.findByRole('heading', {
        name: /^Galeria Cívica & Pátio da Ponta Vermelha$/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId('model-engine-fictive-study-notice'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('model-engine-resolved-uri')).toHaveTextContent(
      '/assets/models/oa-ponta-vermelha-pavilion-demo.glb',
    );

    // Wait for GLTFLoader to parse the real .glb and transition both viewer (status="loaded") and engine (loadState="ready")
    await waitFor(() => {
      expect(screen.getByTestId('architectural-model-viewer')).toHaveAttribute(
        'data-viewer-status',
        'loaded',
      );
      expect(
        document.querySelector('[data-oa-model-stage-slot="true"]'),
      ).toHaveAttribute('data-oa-model-load-state', 'ready');
    });

    // Real telemetry from oa-ponta-vermelha-pavilion-demo.glb (16 meshes · 192 tris) is reported to the page header
    expect(screen.getByTestId('model-engine-loaded-metrics')).toHaveTextContent(
      '16 meshes · 192 tris',
    );

    // Switch to the complete self-contained .gltf demonstrative study
    await user.click(
      screen.getByRole('button', {
        name: /Estudo demonstrativo activo: \.GLTF/i,
      }),
    );
    expect(screen.getByTestId('model-engine-resolved-uri')).toHaveTextContent(
      'data:model/gltf+json;charset=utf-8,',
    );

    await waitFor(() => {
      expect(screen.getByTestId('architectural-model-viewer')).toHaveAttribute(
        'data-viewer-status',
        'loaded',
      );
      expect(screen.getByTestId('model-engine-loaded-metrics')).toHaveTextContent(
        '1 meshes · 1 tris',
      );
    });

    // Upload a temporary local .glb file in the session
    const fileInput = screen.getByTestId(
      'model-engine-file-input',
    ) as HTMLInputElement;
    const validLocalGlb = createValidGlbFile('maquete-local-sessao.glb');
    await user.upload(fileInput, validLocalGlb);

    expect(
      await screen.findByTestId('model-engine-session-file-notice'),
    ).toBeInTheDocument();
    expect(
      within(screen.getByTestId('model-category-session-file')).getByText(
        'maquete-local-sessao.glb',
      ),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByTestId('architectural-model-viewer')).toHaveAttribute(
        'data-viewer-status',
        'loaded',
      );
      expect(screen.getByTestId('model-info-filename')).toHaveTextContent(
        'maquete-local-sessao.glb',
      );
    });

    // Clear session file -> returns to demo-asset
    await user.click(
      screen.getByRole('button', { name: /Limpar ficheiro da sessão/i }),
    );
    expect(
      screen.queryByTestId('model-engine-session-file-notice'),
    ).not.toBeInTheDocument();
    expect(
      screen.getByTestId('model-engine-fictive-study-notice'),
    ).toBeInTheDocument();

    // Navigate Back to Dossier -> verifies Dossier 3D strip and return link
    await user.click(screen.getByRole('link', { name: /Voltar ao Dossier/i }));
    expect(
      await screen.findByTestId('dossier-model-engine-strip'),
    ).toBeInTheDocument();
  });

  it('enforces P0.1 (catalog points only to existing files), P0.2 (empty model source=null never loads another project model), and P1 (50MB unified limit, GLB declared length, and invalid ObjectURL rejection)', async () => {
    const actor = DEMO_USERS[1];
    persistDemoSessionForUser(actor);

    // P0.1: Every non-data: assetPath in DEMO_MODEL_CATALOG must exist on disk in public/
    for (const entry of DEMO_MODEL_CATALOG) {
      if (entry.assetPath.startsWith('data:')) {
        expect(entry.embeddedGltfJson).toBeTruthy();
      } else {
        const diskPath = path.resolve(
          process.cwd(),
          'public',
          entry.assetPath.replace(/^\//, ''),
        );
        expect(fs.existsSync(diskPath)).toBe(true);
      }
    }

    // P1: Unified 50 MB limit across engine and viewer
    expect(DEFAULT_MAX_MODEL_FILE_SIZE_BYTES).toBe(MAX_MODEL_FILE_SIZE_BYTES);
    expect(MAX_MODEL_FILE_SIZE_BYTES).toBe(50 * 1024 * 1024);

    // P1: Reject GLB whose declared length in header does not match actual file byteLength
    const validBytes = createMinimalValidGlbBytes();
    const mismatchedBuffer = validBytes.buffer.slice(0);
    const mismatchedView = new DataView(mismatchedBuffer);
    mismatchedView.setUint32(8, validBytes.byteLength + 64, true); // wrong declared length
    expect(
      validateGlbHeaderBytes(mismatchedBuffer, validBytes.byteLength),
    ).toBe(false);
    const mismatchedFile = new File([mismatchedBuffer], 'comprimento-errado.glb', {
      type: 'model/gltf-binary',
    });
    const mismatchedRes = await validateModelFileSelection(mismatchedFile);
    expect(mismatchedRes.ok).toBe(false);

    // P1: Reject invalid non-blob: temporary URL from URL.createObjectURL instead of inventing fallback
    const badUrlSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValueOnce('http://invalid-non-blob-url.local/model.glb');
    const badUrlResult = await selectSessionModelFile(
      'sd-proj-oa-26-101',
      createValidGlbFile('teste-url.glb'),
    );
    expect(badUrlResult.ok).toBe(false);
    badUrlSpy.mockRestore();

    // P0.2: Project without a loadable model (e.g. sd-proj-oa-25-084 or sd-proj-oa-26-119) renders empty state (source=null) and NEVER loads OA-26-101
    expect(findDemoModelForProject('sd-proj-oa-25-084')).toBeNull();
    expect(findDemoModelForProject('sd-proj-oa-26-119')).toBeNull();

    const emptyProjectView = renderWorkspaceAt(
      '/workspace/projects/sd-proj-oa-25-084/model',
    );
    expect(
      await screen.findByTestId('model-engine-empty-state'),
    ).toBeInTheDocument();
    expect(
      await screen.findByTestId('model-viewer-empty-state'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('architectural-model-viewer')).toHaveAttribute(
      'data-viewer-status',
      'empty',
    );
    expect(
      document.querySelector('[data-oa-model-stage-slot="true"]'),
    ).toHaveAttribute('data-oa-model-load-state', 'idle');
    // Must not show any "Load demonstrative model" button when the project has no demo model
    expect(
      screen.queryByRole('button', { name: /Carregar modelo demonstrativo/i }),
    ).not.toBeInTheDocument();
    emptyProjectView.unmount();
  });

  it('supports all 6 demo profiles and switches PT/EN cleanly on /workspace/projects/:id/model', async () => {
    const user = userEvent.setup();

    for (const demoUser of DEMO_USERS) {
      persistDemoSessionForUser(demoUser);
      const view = renderWorkspaceAt(
        '/workspace/projects/sd-proj-oa-26-101/model',
      );
      expect(
        await screen.findByRole('heading', {
          name: /^(Galeria Cívica & Pátio da Ponta Vermelha|Civic Gallery & Ponta Vermelha Courtyard)$/i,
        }),
      ).toBeInTheDocument();
      view.unmount();
    }

    persistDemoSessionForUser(DEMO_USERS[0]);
    renderWorkspaceAt('/workspace/projects/sd-proj-oa-26-101/model');
    expect(
      await screen.findByText(
        /FASE 04 · MOTOR DE MODELOS 3D & CONTRATO DE FICHEIROS/i,
      ),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Mudar idioma para inglês/i }),
    );
    expect(
      await screen.findByText(/PHASE 04 · 3D MODEL ENGINE & FILE CONTRACT/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Back to Dossier/i }),
    ).toBeInTheDocument();
  });

  it('coordinates WebGL runtime error -> onRetryRecovery -> full recovery without losing session files', async () => {
    const user = userEvent.setup();
    const actor = DEMO_USERS[1];
    persistDemoSessionForUser(actor);

    const view = renderWorkspaceAt('/workspace/projects/sd-proj-oa-26-101/model');
    await waitFor(() => {
      expect(screen.getByTestId('architectural-model-viewer')).toHaveAttribute(
        'data-viewer-status',
        'loaded',
      );
      expect(screen.getByTestId('model-engine-stage-slot')).toHaveAttribute(
        'data-oa-model-load-state',
        'ready',
      );
    });

    // Upload a local .glb file to verify recovery preserves session-file origin rather than wiping it
    const fileInput = screen.getByTestId(
      'model-engine-file-input',
    ) as HTMLInputElement;
    const localGlb = createValidGlbFile('sessao-recuperacao.glb');
    await user.upload(fileInput, localGlb);

    await waitFor(() => {
      expect(screen.getByTestId('model-info-filename')).toHaveTextContent(
        'sessao-recuperacao.glb',
      );
      expect(screen.getByTestId('model-engine-stage-slot')).toHaveAttribute(
        'data-oa-model-load-state',
        'ready',
      );
    });

    // Simulate transient parse/stage failure on next loadAttempt via temporary mock, then click Retry
    const parseSpy = vi
      .spyOn(glbInspectorModule, 'parseGlbSceneAndTelemetry')
      .mockRejectedValueOnce(new Error('Simulated WebGL context failure'));

    // Trigger WebGL unavailability check failure on second demo upload/retry path
    await user.click(
      screen.getByRole('button', { name: /MOD-OA-101-GLTF/i }),
    );
    await screen.findByTestId('model-engine-error-alert');
    expect(screen.getByTestId('model-engine-stage-slot')).toHaveAttribute(
      'data-oa-model-load-state',
      'error',
    );

    // Restore mock and click the Viewer Retry button -> onRetryRecovery clears Engine error and reloads cleanly
    parseSpy.mockRestore();
    await user.click(
      screen.getByRole('button', {
        name: /Tentar novamente com o modelo demonstrativo/i,
      }),
    );

    await waitFor(() => {
      expect(screen.getByTestId('architectural-model-viewer')).toHaveAttribute(
        'data-viewer-status',
        'loaded',
      );
      expect(screen.getByTestId('model-engine-stage-slot')).toHaveAttribute(
        'data-oa-model-load-state',
        'ready',
      );
    });
    expect(
      screen.queryByTestId('model-engine-error-alert'),
    ).not.toBeInTheDocument();
    view.unmount();
  });

  it('supports Phase 08.4 R-13 immersive mode (with Escape exit), collapsible technical panels, single return link, and floating controls', async () => {
    const user = userEvent.setup();
    persistDemoSessionForUser(DEMO_USERS[1]); // Architect

    const view = renderWorkspaceAt('/workspace/projects/sd-proj-oa-26-101/model');
    await waitFor(() => {
      expect(screen.getByTestId('architectural-model-viewer')).toHaveAttribute(
        'data-viewer-status',
        'loaded',
      );
    });

    // 1. Single return link: exactly one "Voltar ao Dossier" link and zero duplicate inner return buttons
    const dossierLinks = screen.getAllByRole('link', { name: /Voltar ao Dossier/i });
    expect(dossierLinks).toHaveLength(1);
    expect(
      screen.queryByRole('button', { name: /Voltar ao dossier/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Catálogo de projectos/i }),
    ).not.toBeInTheDocument();

    // 2. Floating compact controls anchored on the mounted stage — wrap cleanly without forced horizontal scroll, keeping Immersive Mode immediately accessible
    expect(screen.getByTestId('model-viewer-controls')).toHaveAttribute(
      'data-floating',
      'true',
    );
    const floatingToolbar = screen.getByTestId('model-viewer-toolbar');
    expect(floatingToolbar.className).toContain('flex-wrap');
    expect(floatingToolbar.className).not.toContain('overflow-x-auto');
    expect(floatingToolbar.className).not.toContain('flex-nowrap');
    const floatingImmersiveBtn = screen.getByTestId(
      'model-viewer-immersive-toggle',
    );
    expect(floatingImmersiveBtn).toBeVisible();
    expect(floatingImmersiveBtn).toHaveAttribute('aria-pressed', 'false');

    // 3. Collapsible Inspector panel (aria-expanded true -> false -> true)
    const inspectorToggle = screen.getByTestId('model-viewer-inspector-toggle');
    expect(inspectorToggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('model-telemetry-triangles')).toBeInTheDocument();

    await user.click(inspectorToggle);
    expect(inspectorToggle).toHaveAttribute('aria-expanded', 'false');
    expect(
      screen.queryByTestId('model-telemetry-triangles'),
    ).not.toBeInTheDocument();

    await user.click(inspectorToggle);
    expect(inspectorToggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('model-telemetry-triangles')).toBeInTheDocument();

    // 4. Collapsible Files & Notes panel (aria-expanded true -> false -> true)
    const filesToggle = screen.getByTestId('model-engine-files-toggle');
    expect(filesToggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByTestId('model-category-demo-assets')).toBeInTheDocument();

    await user.click(filesToggle);
    expect(filesToggle).toHaveAttribute('aria-expanded', 'false');
    expect(
      screen.queryByTestId('model-category-demo-assets'),
    ).not.toBeInTheDocument();

    await user.click(filesToggle);
    expect(filesToggle).toHaveAttribute('aria-expanded', 'true');

    // 5. Immersive mode hides auxiliary chrome & inspector, maximizes stage, and exits on Escape
    const immersiveToggle = screen.getByTestId('model-engine-immersive-toggle');
    await user.click(immersiveToggle);

    expect(screen.getByTestId('project-model-engine-page')).toHaveAttribute(
      'data-immersive',
      'true',
    );
    expect(screen.getByTestId('architectural-model-viewer')).toHaveAttribute(
      'data-immersive',
      'true',
    );
    expect(
      screen.queryByTestId('model-telemetry-triangles'),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('model-engine-files-toggle'),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('model-engine-exit-immersive')).toBeInTheDocument();

    // Essential camera controls remain accessible inside immersive mode
    expect(
      screen.getByRole('button', { name: /Vista superior/i }),
    ).toBeInTheDocument();

    // Press Escape to exit immersive mode
    await user.keyboard('{Escape}');
    expect(screen.getByTestId('project-model-engine-page')).toHaveAttribute(
      'data-immersive',
      'false',
    );
    expect(screen.getByTestId('model-telemetry-triangles')).toBeInTheDocument();
    expect(screen.getByTestId('model-engine-files-toggle')).toBeInTheDocument();

    view.unmount();
  });
});
