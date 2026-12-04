var RUNTIME_PUBLIC_PATH = "server/chunks/ssr/[turbopack]_runtime.js";
var RELATIVE_ROOT_PATH = "..";
var ASSET_PREFIX = "/_next/";
// Apply forwarded globals from workerData if running in a worker thread
if (typeof require !== 'undefined') {
    try {
        var { workerData } = require('worker_threads');
        if (workerData?.__turbopack_globals__) {
            Object.assign(globalThis, workerData.__turbopack_globals__);
            // Remove internal data so it's not visible to user code
            delete workerData.__turbopack_globals__;
        }
    } catch (_) {
        // Not in a worker thread context, ignore
    }
}
/**
 * This file contains runtime types and functions that are shared between all
 * TurboPack ECMAScript runtimes.
 *
 * It will be prepended to the runtime code of each runtime.
 */ /* eslint-disable @typescript-eslint/no-unused-vars */ /// <reference path="./runtime-types.d.ts" />
/// <reference path="./async-module.ts" />
/**
 * Describes why a module was instantiated.
 * Shared between browser and Node.js runtimes.
 */ var SourceType = /*#__PURE__*/ function(SourceType) {
    /**
   * The module was instantiated because it was included in an evaluated chunk's
   * runtime.
   * SourceData is a ChunkPath.
   */ SourceType[SourceType["Runtime"] = 0] = "Runtime";
    /**
   * The module was instantiated because a parent module imported it.
   * SourceData is a ModuleId.
   */ SourceType[SourceType["Parent"] = 1] = "Parent";
    /**
   * The module was instantiated because it was included in a chunk's hot module
   * update.
   * SourceData is an array of ModuleIds or undefined.
   */ SourceType[SourceType["Update"] = 2] = "Update";
    return SourceType;
}(SourceType || {});
/**
 * Flag indicating which module object type to create when a module is merged. Set to `true`
 * by each runtime that uses ModuleWithDirection (browser dev-base.ts, nodejs dev-base.ts,
 * nodejs build-base.ts). Browser production (build-base.ts) leaves it as `false` since it
 * uses plain Module objects.
 */ let createModuleWithDirectionFlag = false;
/**
 * Maps module IDs to the factory functions that instantiate them.
 */ const moduleFactories = new Map();
const REEXPORTED_OBJECTS = new WeakMap();
/**
 * Constructs the `__turbopack_context__` object for a module.
 */ function Context(module, exports) {
    this.m = module;
    // We need to store this here instead of accessing it from the module object to:
    // 1. Make it available to factories directly, since we rewrite `this` to
    //    `__turbopack_context__.e` in CJS modules.
    // 2. Support async modules which rewrite `module.exports` to a promise, so we
    //    can still access the original exports object from functions like
    //    `esmExport`
    // Ideally we could find a new approach for async modules and drop this property altogether.
    this.e = exports;
}
const contextPrototype = Context.prototype;
contextPrototype.M = moduleFactories;
const hasOwnProperty = Object.prototype.hasOwnProperty;
const toStringTag = typeof Symbol !== 'undefined' && Symbol.toStringTag;
function defineProp(obj, name, options) {
    if (!hasOwnProperty.call(obj, name)) Object.defineProperty(obj, name, options);
}
/**
 * Returns the cached module for `id`, or `undefined` if it has not been
 * instantiated yet. Rethrows the error if the module's factory threw.
 */ function getCachedModule(moduleCache, id) {
    const module = moduleCache.get(id);
    if (module?.error) {
        throw module.error;
    }
    return module;
}
function getOverwrittenModule(moduleCache, id) {
    let module = moduleCache.get(id);
    if (module === undefined) {
        if (createModuleWithDirectionFlag) {
            // set in development modes for hmr support
            module = createModuleWithDirection(id);
        } else {
            module = createModuleObject(id);
        }
        moduleCache.set(id, module);
    }
    return module;
}
/**
 * Creates the module object. Only done here to ensure all module objects have the same shape.
 */ function createModuleObject(id) {
    return {
        exports: {},
        error: undefined,
        id,
        namespaceObject: undefined
    };
}
function createModuleWithDirection(id) {
    return {
        exports: {},
        error: undefined,
        id,
        namespaceObject: undefined,
        parents: [],
        children: []
    };
}
const BindingTag_Value = 0;
/**
 * Terminates a module's group of entries in an {@link EsmReexports} list.
 */ const REEXPORT_GROUP_END = 0;
/**
 * Adds the getters to the exports object.
 */ function esm(exports, bindings, dynamic) {
    defineProp(exports, '__esModule', {
        value: true
    });
    if (toStringTag) defineProp(exports, toStringTag, {
        value: 'Module'
    });
    let i = 0;
    while(i < bindings.length){
        const propName = bindings[i++];
        const tagOrFunction = bindings[i++];
        if (typeof tagOrFunction === 'number') {
            if (tagOrFunction === BindingTag_Value) {
                defineProp(exports, propName, {
                    value: bindings[i++],
                    enumerable: true,
                    writable: false
                });
            } else {
                throw new Error(`unexpected tag: ${tagOrFunction}`);
            }
        } else {
            const getterFn = tagOrFunction;
            if (typeof bindings[i] === 'function') {
                const setterFn = bindings[i++];
                defineProp(exports, propName, {
                    get: getterFn,
                    set: setterFn,
                    enumerable: true
                });
            } else {
                defineProp(exports, propName, {
                    get: getterFn,
                    enumerable: true
                });
            }
        }
    }
    // The properties defined above are already non-configurable and
    // non-writable, so the namespace's existing exports are effectively
    // immutable. Sealing additionally makes the object non-extensible, matching
    // real ESM-namespace semantics. Modules with dynamic re-exports
    // (`export *` from a CommonJS module) must stay extensible so the dynamic
    // export proxy can surface keys discovered at runtime, so skip the seal for
    // them.
    if (!dynamic) Object.seal(exports);
}
/**
 * Makes the module an ESM with exports
 */ function esmExport(bindings, id, dynamic) {
    let module;
    let exports;
    if (id != null) {
        module = getOverwrittenModule(this.c, id);
        exports = module.exports;
    } else {
        module = this.m;
        exports = this.e;
    }
    module.namespaceObject = exports;
    esm(exports, bindings, dynamic);
}
contextPrototype.s = esmExport;
/**
 * Registers re-exports that all forward to properties of other modules.
 *
 * This is a compact spelling of the pattern
 *
 * ```js
 * var ns = context.i(moduleId)
 * context.s([exportName, () => ns[importedName], ...])
 * ```
 *
 * The list is a flat sequence of groups. Each group starts with the source the exports come from,
 * followed by that group's entries, and is terminated by the `0` sentinel (or the end of the list).
 *
 * The group head is either a **module id**, which is instantiated here:
 *
 * ```js
 * context.S([
 *   76061, 'default', 'f', 'named', 'A', 0,
 *   29842, 'otherModule', 'f',
 * ])
 * ```
 *
 * or the **namespace value** of a module that has already been imported, which is used directly:
 *
 * ```js
 * var ns1 = context.i(76061)
 * context.S([ns1, 'default', 'f', 'named', 'A'])
 * ```
 *
 * The producer picks the namespace form when it has generated the import anyway -- because some
 * later import must not be reordered past it -- so nothing is instantiated twice. The two are told
 * apart by type: a module id is always a string or number. A CommonJS function export produces a
 * callable namespace value, so namespace heads can be functions as well as objects.
 *
 * Entries are `exportName, importedName` pairs, except when a group holds exactly one string. That
 * string is then a comma-joined list of the same pairs, which saves the repeated quoting:
 *
 * ```js
 * context.S([
 *   76061, 'default,f,named,A', 0,
 *   29842, 'otherModule,f',
 * ])
 * ```
 *
 * The producer picks that spelling independently for each group whose names contain no commas,
 * since that group's names are recovered by splitting on them.
 *
 * Groups whose head is a module id are instantiated in list order, at the point where the call
 * appears, so the producer must not merge such a group across an import of another module. The
 * destination reuses a source data value or getter descriptor when one exists, falling back to a
 * wrapper getter for dynamic/proxy/inherited properties.
 *
 * `id` names the module the exports belong to when this module was merged into a scope-hoisting
 * group, exactly as it does for {@link EsmExport}.
 *
 * Only the source descriptor's payload (value or getter) is reused. {@link esm} still defines a
 * fresh enumerable, non-configurable destination property, and no source setter is ever forwarded.
 */ function esmReexport(list, id) {
    const bindings = [];
    let i = 0;
    while(i < list.length){
        const head = list[i++];
        const start = i;
        while(i < list.length && list[i] !== REEXPORT_GROUP_END)i++;
        const end = i;
        // Skip the sentinel, if this group was terminated by one rather than by the end of the list.
        i++;
        // Module ids are always strings or numbers. Other values are already-imported namespaces;
        // notably, interop with a CommonJS function export produces a callable namespace function.
        // `esmImport` may return a promise for an async module, but re-exports of async modules keep
        // going through `context.s`, so the producer never routes them here and this stays synchronous.
        const namespace = typeof head === 'string' || typeof head === 'number' ? esmImport.call(this, head) : head;
        if (end - start === 1) {
            const pairs = list[start].split(',');
            for(let j = 0; j < pairs.length; j += 2){
                appendReexportBinding(bindings, pairs[j], namespace, pairs[j + 1]);
            }
        } else {
            for(let j = start; j < end; j += 2){
                appendReexportBinding(bindings, list[j], namespace, list[j + 1]);
            }
        }
    }
    esmExport.call(this, bindings, id);
}
contextPrototype.S = esmReexport;
function appendReexportBinding(bindings, exportedName, namespace, importedName) {
    const descriptor = Reflect.getOwnPropertyDescriptor(namespace, importedName);
    if (descriptor) {
        if ('value' in descriptor) {
            // Code generation only routes immutable imported bindings through this helper, so a data
            // descriptor is a constant export and can be captured once.
            bindings.push(exportedName, BindingTag_Value, descriptor.value);
            return;
        }
        if (descriptor.get) {
            // Accessors remain live by reusing the source getter. `esmReexport` is only called by
            // generated code: every group head is either produced by
            // `this.i` or is the namespace variable from a generated `this.i` call. Every getter on such
            // a namespace is receiver-independent: ESM bindings are compiler-generated arrow functions,
            // and the CommonJS/dynamic-namespace paths create arrows in `createGetter` and
            // `getOwnPropertyDescriptor`. The destination can therefore reuse the exact function instead
            // of allocating another wrapper getter.
            bindings.push(exportedName, descriptor.get);
            return;
        }
    }
    // Dynamic/proxy/inherited CommonJS edge cases may not expose a usable own descriptor.
    bindings.push(exportedName, ()=>namespace[importedName]);
}
function ensureDynamicExports(module, exports) {
    let reexportedObjects = REEXPORTED_OBJECTS.get(module);
    if (!reexportedObjects) {
        REEXPORTED_OBJECTS.set(module, reexportedObjects = []);
        // Returns the re-exported object that provides `prop` as an own property,
        // or `undefined` if none does. The traps share this logic so they always
        // agree on which keys are synthesized from `reexportedObjects`. `default`
        // is never re-exported by `export *`, so it is never synthesized.
        const reexportOwning = (prop)=>{
            if (prop !== 'default') {
                for (const obj of reexportedObjects){
                    if (hasOwnProperty.call(obj, prop)) return obj;
                }
            }
            return undefined;
        };
        // Modules with dynamic re-exports are not sealed by `esm()`, so the
        // target beneath the namespace stays extensible. That is what lets the
        // `ownKeys` and `getOwnPropertyDescriptor` traps legally report keys that
        // exist on `reexportedObjects` but not on the target itself.
        module.exports = module.namespaceObject = new Proxy(exports, {
            get (target, prop) {
                if (hasOwnProperty.call(target, prop) || prop === 'default' || prop === '__esModule') {
                    return Reflect.get(target, prop);
                }
                const obj = reexportOwning(prop);
                return obj && Reflect.get(obj, prop);
            },
            // The namespace is read-only, like a real esm namespace object. The
            // re-exported modules can still mutate their own exports (exposed live
            // via `get`), but mutating the namespace itself is rejected. Refusing
            // here, rather than forwarding to the extensible target, also prevents an
            // assignment/definition from shadowing a dynamic re-export. It also
            // prevents delete from removing a static export.
            set () {
                return false;
            },
            defineProperty () {
                return false;
            },
            deleteProperty () {
                return false;
            },
            // The `has` trap ensures that `'exportName' in starImports` will reflect
            // the truth of whether a key is exported.
            has (target, prop) {
                if (Reflect.has(target, prop)) return true;
                if (prop === 'default' || prop === '__esModule') return false;
                return reexportOwning(prop) !== undefined;
            },
            // ownKeys and getOwnPropertyDescriptor together make the keys enumerable.
            // If a value is returned from `ownKeys` but its property descriptor is
            // not enumerable, it will not be visible to iterator methods.
            // Collectively, they allow code like the following:
            //
            // ```
            // // module.js re-exports dynamic CJS exports
            // export * from './legacyModule.cjs'
            //
            // // from another JS file, reference the re-exported dynamic values
            // import * as Namespace from './module.js'
            // Object.keys(Namespace)
            // ```
            ownKeys (target) {
                const keys = Reflect.ownKeys(target);
                for (const obj of reexportedObjects){
                    for (const key of Reflect.ownKeys(obj)){
                        if (key !== 'default' && !keys.includes(key)) keys.push(key);
                    }
                }
                return keys;
            },
            getOwnPropertyDescriptor (target, prop) {
                const own = Reflect.getOwnPropertyDescriptor(target, prop);
                if (own || prop === 'default' || prop === '__esModule') return own;
                const obj = reexportOwning(prop);
                if (obj) {
                    // Synthetic keys don't exist on the target, so they MUST be
                    // reported as configurable. However the set/delete traps above will
                    // prevent them from actually being changed
                    return {
                        enumerable: true,
                        configurable: true,
                        get: ()=>Reflect.get(obj, prop)
                    };
                }
                return undefined;
            }
        });
    }
    return reexportedObjects;
}
/**
 * Dynamically exports properties from an object
 */ function dynamicExport(object, id) {
    let module;
    let exports;
    if (id != null) {
        module = getOverwrittenModule(this.c, id);
        exports = module.exports;
    } else {
        module = this.m;
        exports = this.e;
    }
    const reexportedObjects = ensureDynamicExports(module, exports);
    if (typeof object === 'object' && object !== null) {
        reexportedObjects.push(object);
    }
}
contextPrototype.j = dynamicExport;
function exportValue(value, id) {
    let module;
    if (id != null) {
        module = getOverwrittenModule(this.c, id);
    } else {
        module = this.m;
    }
    module.exports = value;
}
contextPrototype.v = exportValue;
function exportNamespace(namespace, id) {
    let module;
    if (id != null) {
        module = getOverwrittenModule(this.c, id);
    } else {
        module = this.m;
    }
    module.exports = module.namespaceObject = namespace;
}
contextPrototype.n = exportNamespace;
function createGetter(obj, key) {
    return ()=>obj[key];
}
/**
 * @returns prototype of the object
 */ const getProto = Object.getPrototypeOf ? (obj)=>Object.getPrototypeOf(obj) : (obj)=>obj.__proto__;
/** Prototypes that are not expanded for exports */ const LEAF_PROTOTYPES = [
    null,
    getProto({}),
    getProto([]),
    getProto(getProto)
];
/**
 * @param raw
 * @param ns
 * @param allowExportDefault
 *   * `false`: will have the raw module as default export
 *   * `true`: will have the default property as default export
 */ function interopEsm(raw, ns, allowExportDefault) {
    const bindings = [];
    let defaultLocation = -1;
    for(let current = raw; (typeof current === 'object' || typeof current === 'function') && !LEAF_PROTOTYPES.includes(current); current = getProto(current)){
        for (const key of Object.getOwnPropertyNames(current)){
            bindings.push(key, createGetter(raw, key));
            if (defaultLocation === -1 && key === 'default') {
                defaultLocation = bindings.length - 1;
            }
        }
    }
    // this is not really correct
    // we should set the `default` getter if the imported module is a `.cjs file`
    if (!(allowExportDefault && defaultLocation >= 0)) {
        // Replace the binding with one for the namespace itself in order to preserve iteration order.
        if (defaultLocation >= 0) {
            // Replace the getter with the value
            bindings.splice(defaultLocation, 1, BindingTag_Value, raw);
        } else {
            bindings.push('default', BindingTag_Value, raw);
        }
    }
    esm(ns, bindings);
    return ns;
}
function createNS(raw) {
    if (typeof raw === 'function') {
        return function(...args) {
            return raw.apply(this, args);
        };
    } else {
        return Object.create(null);
    }
}
function esmImport(id) {
    const module = getOrInstantiateModuleFromParent(id, this.m);
    // any ES module has to have `module.namespaceObject` defined.
    if (module.namespaceObject) return module.namespaceObject;
    // only ESM can be an async module, so we don't need to worry about exports being a promise here.
    const raw = module.exports;
    return module.namespaceObject = interopEsm(raw, createNS(raw), raw && raw.__esModule);
}
contextPrototype.i = esmImport;
function asyncLoader(moduleId) {
    const loader = getOrInstantiateModuleFromParent(moduleId, this.m).exports;
    return loader(esmImport.bind(this));
}
contextPrototype.A = asyncLoader;
// Add a simple runtime require so that environments without one can still pass
// `typeof require` CommonJS checks so that exports are correctly registered.
const runtimeRequire = // @ts-ignore
typeof require === 'function' ? require : function require1() {
    throw new Error('Unexpected use of runtime require');
};
contextPrototype.t = runtimeRequire;
function commonJsRequire(id) {
    return getOrInstantiateModuleFromParent(id, this.m).exports;
}
contextPrototype.r = commonJsRequire;
/**
 * Remove fragments and query parameters since they are never part of the context map keys
 *
 * This matches how we parse patterns at resolving time.  Arguably we should only do this for
 * strings passed to `import` but the resolve does it for `import` and `require` and so we do
 * here as well.
 */ function parseRequest(request) {
    // Per the URI spec fragments can contain `?` characters, so we should trim it off first
    // https://datatracker.ietf.org/doc/html/rfc3986#section-3.5
    const hashIndex = request.indexOf('#');
    if (hashIndex !== -1) {
        request = request.substring(0, hashIndex);
    }
    const queryIndex = request.indexOf('?');
    if (queryIndex !== -1) {
        request = request.substring(0, queryIndex);
    }
    return request;
}
/**
 * `require.context` and require/import expression runtime.
 */ function moduleContextFactory(ids, mode = 0) {
    const context = this;
    const parentModule = this.m;
    const map = {};
    for(let i = 0; i < ids.length; i += 2){
        const entry = ids[i + 1];
        let id;
        let module;
        if (typeof entry === 'function') {
            // A function is given for a module without an id to load it by: mostly a
            // request that throws an error (e.g. one that can't be resolved), and also an
            // external. As there is no id, `resolve` calls the function too, so that it
            // throws the same error.
            id = module = entry;
        } else {
            id = ()=>entry;
            if (mode === 0) {
                // inlined require implementation, which gives an ignored module empty exports
                module = ()=>entry === undefined ? {} : getOrInstantiateModuleFromParent(entry, parentModule).exports;
            } else if (entry === undefined) {
                module = ()=>Promise.resolve({});
            } else if (mode === 1) {
                // Like `import()`, the module is evaluated asynchronously.
                module = ()=>Promise.resolve().then(()=>esmImport.call(context, entry));
            } else {
                module = ()=>asyncLoader.call(context, entry);
            }
        }
        map[ids[i]] = {
            id,
            module
        };
    }
    function moduleContext(id) {
        id = parseRequest(id);
        if (hasOwnProperty.call(map, id)) {
            return map[id].module();
        }
        const e = new Error(`Cannot find module '${id}'`);
        e.code = 'MODULE_NOT_FOUND';
        throw e;
    }
    moduleContext.keys = ()=>{
        return Object.keys(map);
    };
    moduleContext.resolve = (id)=>{
        id = parseRequest(id);
        if (hasOwnProperty.call(map, id)) {
            return map[id].id();
        }
        const e = new Error(`Cannot find module '${id}'`);
        e.code = 'MODULE_NOT_FOUND';
        throw e;
    };
    moduleContext.import = async (id)=>{
        return await moduleContext(id);
    };
    return moduleContext;
}
contextPrototype.f = moduleContextFactory;
/**
 * Returns the path of a chunk defined by its data.
 */ function getChunkPath(chunkData) {
    return typeof chunkData === 'string' ? chunkData : chunkData.path;
}
// Load the CompressedModuleFactories of a chunk into the `moduleFactories` Map.
// The flat format alternates one or more module IDs with their factory function.
// Strict factories can be prepended as a nested array.
function installCompressedModuleFactories(chunkModules, offset, newModuleId) {
    let i = offset;
    const strictFactories = chunkModules[i];
    if (Array.isArray(strictFactories)) {
        installCompressedModuleFactories(strictFactories, 0, newModuleId);
        i++;
    }
    while(i < chunkModules.length){
        let end = i + 1;
        // Find our factory function
        while(end < chunkModules.length && typeof chunkModules[end] !== 'function'){
            end++;
        }
        if (end === chunkModules.length) {
            throw new Error('malformed chunk format, expected a factory function');
        }
        // Install the factory for each module ID that doesn't already have one.
        // When some IDs in this group already have a factory, reuse that existing
        // group factory for the missing IDs to keep all IDs in the group consistent.
        // Otherwise, install the factory from this chunk.
        const moduleFactoryFn = chunkModules[end];
        let existingGroupFactory = undefined;
        for(let j = i; j < end; j++){
            const id = chunkModules[j];
            const existingFactory = moduleFactories.get(id);
            if (existingFactory) {
                existingGroupFactory = existingFactory;
                break;
            }
        }
        const factoryToInstall = existingGroupFactory ?? moduleFactoryFn;
        let didInstallFactory = false;
        for(let j = i; j < end; j++){
            const id = chunkModules[j];
            if (!moduleFactories.has(id)) {
                if (!didInstallFactory) {
                    if (factoryToInstall === moduleFactoryFn) {
                        applyModuleFactoryName(moduleFactoryFn);
                    }
                    didInstallFactory = true;
                }
                moduleFactories.set(id, factoryToInstall);
                newModuleId?.(id);
            }
        }
        i = end + 1;
    }
}
/**
 * A pseudo "fake" URL object to resolve to its relative path.
 *
 * When UrlRewriteBehavior is set to relative, calls to the `new URL()` will construct url without base using this
 * runtime function to generate context-agnostic urls between different rendering context, i.e ssr / client to avoid
 * hydration mismatch.
 *
 * This is based on webpack's existing implementation:
 * https://github.com/webpack/webpack/blob/87660921808566ef3b8796f8df61bd79fc026108/lib/runtime/RelativeUrlRuntimeModule.js
 */ const relativeURL = function relativeURL(inputUrl) {
    const realUrl = new URL(inputUrl, 'x:/');
    const values = {};
    for(const key in realUrl)values[key] = realUrl[key];
    values.href = inputUrl;
    values.pathname = inputUrl.replace(/[?#].*/, '');
    values.origin = values.protocol = '';
    values.toString = values.toJSON = (..._args)=>inputUrl;
    for(const key in values)Object.defineProperty(this, key, {
        enumerable: true,
        configurable: true,
        value: values[key]
    });
};
relativeURL.prototype = URL.prototype;
contextPrototype.U = relativeURL;
/**
 * Utility function to ensure all variants of an enum are handled.
 */ function invariant(never, computeMessage) {
    throw new Error(`Invariant: ${computeMessage(never)}`);
}
/**
 * Constructs an error message for when a module factory is not available.
 */ function factoryNotAvailableMessage(moduleId, sourceType, sourceData) {
    let instantiationReason;
    switch(sourceType){
        case 0:
            instantiationReason = `as a runtime entry of chunk ${sourceData}`;
            break;
        case 1:
            instantiationReason = `because it was required from module ${sourceData}`;
            break;
        case 2:
            instantiationReason = 'because of an HMR update';
            break;
        default:
            invariant(sourceType, (sourceType)=>`Unknown source type: ${sourceType}`);
    }
    return `Module ${moduleId} was instantiated ${instantiationReason}, but the module factory is not available.`;
}
/**
 * Returns a `file://` URL under a synthetic directory named after `root`
 * (`ROOT` for the project root), for when the real filesystem path is unknown.
 * The root name and path segments are percent-encoded so the result is always
 * a valid file URI.
 */ function placeholderFileUrl(modulePath, root) {
    return `file:///${encodeURIComponent(root ?? 'ROOT')}/${modulePath.split('/').map(encodeURIComponent).join('/')}`;
}
/**
 * A stub function to make `require` available but non-functional in ESM.
 */ function requireStub(_moduleId) {
    throw new Error('dynamic usage of require is not supported');
}
contextPrototype.z = requireStub;
// Make `globalThis` available to the module in a way that cannot be shadowed by a local variable.
contextPrototype.g = globalThis;
function applyModuleFactoryName(factory) {
    // Give the module factory a nice name to improve stack traces.
    Object.defineProperty(factory, 'name', {
        value: 'module evaluation'
    });
}
/// <reference path="./runtime-types.d.ts" />
/// <reference path="./runtime-utils.ts" />
/**
 * Top-level-await / async-module machinery. This is only included in the runtime
 * when the module graph actually contains an async module (a module with
 * top-level await, or one that transitively depends on one). When no async
 * module is present, the chunk items never reference `__turbopack_context__.a`,
 * so this whole file can be omitted.
 *
 * everything below is adapted from webpack
 * https://github.com/webpack/webpack/blob/6be4065ade1e252c1d8dcba4af0f43e32af1bdc1/lib/runtime/AsyncModuleRuntimeModule.js#L13
 */ const turbopackQueues = Symbol('turbopack queues');
const turbopackExports = Symbol('turbopack exports');
const turbopackError = Symbol('turbopack error');
function isPromise(maybePromise) {
    return maybePromise != null && typeof maybePromise === 'object' && 'then' in maybePromise && typeof maybePromise.then === 'function';
}
function isAsyncModuleExt(obj) {
    return turbopackQueues in obj;
}
function createPromise() {
    let resolve;
    let reject;
    const promise = new Promise((res, rej)=>{
        reject = rej;
        resolve = res;
    });
    return {
        promise,
        resolve: resolve,
        reject: reject
    };
}
function resolveQueue(queue) {
    if (queue && queue.status !== 1) {
        queue.status = 1;
        queue.forEach((fn)=>fn.queueCount--);
        queue.forEach((fn)=>fn.queueCount-- ? fn.queueCount++ : fn());
    }
}
function wrapDeps(deps) {
    return deps.map((dep)=>{
        if (dep !== null && typeof dep === 'object') {
            if (isAsyncModuleExt(dep)) return dep;
            if (isPromise(dep)) {
                const queue = Object.assign([], {
                    status: 0
                });
                const obj = {
                    [turbopackExports]: {},
                    [turbopackQueues]: (fn)=>fn(queue)
                };
                dep.then((res)=>{
                    obj[turbopackExports] = res;
                    resolveQueue(queue);
                }, (err)=>{
                    obj[turbopackError] = err;
                    resolveQueue(queue);
                });
                return obj;
            }
        }
        return {
            [turbopackExports]: dep,
            [turbopackQueues]: ()=>{}
        };
    });
}
function asyncModule(body, hasAwait) {
    const module = this.m;
    const queue = hasAwait ? Object.assign([], {
        status: -1
    }) : undefined;
    const depQueues = new Set();
    const { resolve, reject, promise: rawPromise } = createPromise();
    const promise = Object.assign(rawPromise, {
        [turbopackExports]: module.exports,
        [turbopackQueues]: (fn)=>{
            queue && fn(queue);
            depQueues.forEach(fn);
            promise['catch'](()=>{});
        }
    });
    const attributes = {
        get () {
            return promise;
        },
        set (v) {
            // Calling `esmExport` leads to this.
            if (v !== promise) {
                promise[turbopackExports] = v;
            }
        }
    };
    Object.defineProperty(module, 'exports', attributes);
    Object.defineProperty(module, 'namespaceObject', attributes);
    function handleAsyncDependencies(deps) {
        const currentDeps = wrapDeps(deps);
        const getResult = ()=>currentDeps.map((d)=>{
                if (d[turbopackError]) throw d[turbopackError];
                return d[turbopackExports];
            });
        const { promise, resolve } = createPromise();
        const fn = Object.assign(()=>resolve(getResult), {
            queueCount: 0
        });
        function fnQueue(q) {
            if (q !== queue && !depQueues.has(q)) {
                depQueues.add(q);
                if (q && q.status === 0) {
                    fn.queueCount++;
                    q.push(fn);
                }
            }
        }
        currentDeps.map((dep)=>dep[turbopackQueues](fnQueue));
        return fn.queueCount ? promise : getResult();
    }
    function asyncResult(err) {
        if (err) {
            reject(promise[turbopackError] = err);
        } else {
            resolve(promise[turbopackExports]);
        }
        resolveQueue(queue);
    }
    body(handleAsyncDependencies, asyncResult);
    if (queue && queue.status === -1) {
        queue.status = 0;
    }
}
contextPrototype.a = asyncModule;
/// <reference path="../shared/runtime/runtime-utils.ts" />
/// A 'base' utilities to support runtime can have externals.
/// Currently this is for node.js / edge runtime both.
/// If a fn requires node.js specific behavior, it should be placed in `node-external-utils` instead.
async function externalImport(id) {
    let raw;
    try {
        switch (id) {
  case "next/dist/compiled/@vercel/og/index.node.js":
    raw = await import("next/dist/compiled/@vercel/og/index.edge.js");
    break;
  default:
    raw = await import(id);
};
    } catch (err) {
        // TODO(alexkirsz) This can happen when a client-side module tries to load
        // an external module we don't provide a shim for (e.g. querystring, url).
        // For now, we fail semi-silently, but in the future this should be a
        // compilation error.
        throw new Error(`Failed to load external module ${id}: ${err}`);
    }
    if (raw && raw.__esModule && raw.default && 'default' in raw.default) {
        return interopEsm(raw.default, createNS(raw), true);
    }
    return raw;
}
contextPrototype.y = externalImport;
function externalRequire(id, thunk, esm = false) {
    let raw;
    try {
        raw = thunk();
    } catch (err) {
        // TODO(alexkirsz) This can happen when a client-side module tries to load
        // an external module we don't provide a shim for (e.g. querystring, url).
        // For now, we fail semi-silently, but in the future this should be a
        // compilation error.
        throw new Error(`Failed to load external module ${id}: ${err}`);
    }
    if (!esm || raw.__esModule) {
        return raw;
    }
    return interopEsm(raw, createNS(raw), true);
}
externalRequire.resolve = (id, options)=>{
    return require.resolve(id, options);
};
contextPrototype.x = externalRequire;
/* eslint-disable @typescript-eslint/no-unused-vars */ const path = require('path');
const relativePathToRuntimeRoot = path.relative(RUNTIME_PUBLIC_PATH, '.');
// Compute the relative path to the `distDir`.
const relativePathToDistRoot = path.join(relativePathToRuntimeRoot, RELATIVE_ROOT_PATH);
const RUNTIME_ROOT = path.resolve(__filename, relativePathToRuntimeRoot);
// Compute the absolute path to the root, by stripping distDir from the absolute path to this file.
const ABSOLUTE_ROOT = path.resolve(__filename, relativePathToDistRoot);
/**
 * Returns an absolute path to the given module path.
 * Module path should be relative, either path to a file or a directory.
 *
 * This fn allows to calculate an absolute path for some global static values, such as
 * `__dirname` or `import.meta.url` that Turbopack will not embeds in compile time.
 * See ImportMetaBinding::code_generation for the usage.
 */ function resolveAbsolutePath(modulePath) {
    if (modulePath) {
        return path.join(ABSOLUTE_ROOT, modulePath);
    }
    return ABSOLUTE_ROOT;
}
Context.prototype.P = resolveAbsolutePath;
/**
 * Returns an absolute `file://` URL for the given module path, which is
 * relative to the project root or the named `root`.
 *
 * Uses `url.pathToFileURL` so that the resulting URL is a valid file URI on
 * all platforms (forward slashes on Windows, drive letters handled
 * correctly, path segments URL-encoded).
 *
 * The location of a named `root` isn't known at runtime (the output may have
 * been moved away from the sources), so this returns a placeholder URL for it.
 */ function resolveFileUrl(modulePath, root) {
    if (root !== undefined) {
        return placeholderFileUrl(modulePath, root);
    }
    return require('url').pathToFileURL(resolveAbsolutePath(modulePath)).href;
}
Context.prototype.F = resolveFileUrl;
/* eslint-disable @typescript-eslint/no-unused-vars */ /// <reference path="../../shared/runtime/runtime-utils.ts" />
/// <reference path="../../shared-node/base-externals-utils.ts" />
/// <reference path="../../shared-node/node-externals-utils.ts" />
/// <reference path="./nodejs-globals.d.ts" />
/**
 * Base Node.js runtime shared between production and development.
 * Contains chunk loading, module caching, and other non-HMR functionality.
 */ process.env.TURBOPACK = '1';
const url = require('url');
/**
 * Returns an absolute path to the given module's id.
 */ function resolvePathFromModule(moduleId) {
    const exported = getOrInstantiateModuleFromParent(moduleId, this.m).exports;
    const exportedPath = exported?.default ?? exported;
    if (typeof exportedPath !== 'string') {
        return exported;
    }
    const strippedAssetPrefix = exportedPath.slice(ASSET_PREFIX.length);
    const resolved = path.resolve(RUNTIME_ROOT, strippedAssetPrefix);
    return url.pathToFileURL(resolved).href;
}
/**
 * Exports a URL value. No suffix is added in Node.js runtime.
 */ function exportUrl(urlValue, id) {
    exportValue.call(this, urlValue, id);
}
function loadRuntimeChunk(sourcePath, chunkData) {
    if (typeof chunkData === 'string') {
        loadRuntimeChunkPath(sourcePath, chunkData);
    } else {
        loadRuntimeChunkPath(sourcePath, chunkData.path);
    }
}
const loadedChunks = new Set();
const unsupportedLoadChunk = Promise.resolve(undefined);
const loadedChunk = Promise.resolve(undefined);
const chunkCache = new Map();
function clearChunkCache() {
    chunkCache.clear();
    loadedChunks.clear();
}
function loadRuntimeChunkPath(sourcePath, chunkPath) {
    if (!isJs(chunkPath)) {
        // We only support loading JS chunks in Node.js.
        // This branch can be hit when trying to load a CSS chunk.
        return;
    }
    if (loadedChunks.has(chunkPath)) {
        return;
    }
    try {
        const resolved = path.resolve(RUNTIME_ROOT, chunkPath);
        const chunkModules = requireChunk(chunkPath);
        installCompressedModuleFactories(chunkModules, 0);
        loadedChunks.add(chunkPath);
    } catch (cause) {
        let errorMessage = `Failed to load chunk ${chunkPath}`;
        if (sourcePath) {
            errorMessage += ` from runtime for chunk ${sourcePath}`;
        }
        const error = new Error(errorMessage, {
            cause
        });
        error.name = 'ChunkLoadError';
        throw error;
    }
}
function loadChunkAsync(chunkData) {
    const chunkPath = typeof chunkData === 'string' ? chunkData : chunkData.path;
    if (!isJs(chunkPath)) {
        // We only support loading JS chunks in Node.js.
        // This branch can be hit when trying to load a CSS chunk.
        return unsupportedLoadChunk;
    }
    let entry = chunkCache.get(chunkPath);
    if (entry === undefined) {
        const sourceModuleId = this.m.id;
        // `ensureChunk` is conditionally installed to support lazy dynamic imports during SSR
        // It can be used to call back into turbopack to compile the chunk we are about to reference.
        const ensureChunk = globalThis.__turbopack_ensure_chunk__;
        let ensuring = undefined;
        if (ensureChunk !== undefined) {
            try {
                // Returns `undefined` when the chunk can be required right away.
                ensuring = ensureChunk(chunkPath);
            } catch (error) {
                // Don't cache a failure to compile the chunk, so that the next load
                // retries it.
                return Promise.reject(error);
            }
        }
        if (ensuring === undefined) {
            entry = requireChunk(chunkPath, sourceModuleId);
        } else {
            // The chunk is being compiled on demand before it can be required.
            // Cache the combined promise right away so that every caller (including
            // concurrent ones) gets the same promise for this chunk.
            const ensured = Promise.resolve(ensuring).then(()=>requireChunk(chunkPath, sourceModuleId), (error)=>{
                // Don't cache a failure to compile the chunk, so that the next load
                // retries it.
                if (chunkCache.get(chunkPath) === ensured) {
                    chunkCache.delete(chunkPath);
                }
                throw error;
            });
            entry = ensured;
        }
        chunkCache.set(chunkPath, entry);
    }
    // TODO: Return an instrumented Promise that React can use instead of relying on referential equality.
    return entry;
}
function requireChunk(chunkPath, sourceModuleId) {
    try {
        // resolve to an absolute path to simplify `require` handling
        const resolved = path.resolve(RUNTIME_ROOT, chunkPath);
        // TODO: consider switching to `import()` to enable concurrent chunk loading and async file io
        // However this is incompatible with hot reloading (since `import` doesn't use the require cache)
        const chunkModules = requireChunk(chunkPath);
        installCompressedModuleFactories(chunkModules, 0);
        return loadedChunk;
    } catch (cause) {
        const errorMessage = `Failed to load chunk ${chunkPath} from module ${sourceModuleId}`;
        const error = new Error(errorMessage, {
            cause
        });
        error.name = 'ChunkLoadError';
        // Cache the failure promise, future requests will also get this same rejection
        return Promise.reject(error);
    }
}
contextPrototype.l = loadChunkAsync;
function loadChunkAsyncByUrl(chunkUrl) {
    const path1 = url.fileURLToPath(new URL(chunkUrl, RUNTIME_ROOT));
    return loadChunkAsync.call(this, path1);
}
contextPrototype.L = loadChunkAsyncByUrl;
// Shared runtime primitive: the root that on-disk chunk paths are resolved
// against. Used by the bundled wasm helper (exposed as `__turbopack_runtime_root__`).
contextPrototype.w = RUNTIME_ROOT;
const regexJsUrl = /\.js(?:\?[^#]*)?(?:#.*)?$/;
/**
 * Checks if a given path/URL ends with .js, optionally followed by ?query or #fragment.
 */ function isJs(chunkUrlOrPath) {
    return regexJsUrl.test(chunkUrlOrPath);
}
/* eslint-disable @typescript-eslint/no-unused-vars */ /// <reference path="./runtime-base.ts" />
/**
 * Production Node.js runtime.
 * Uses ModuleWithDirection and simple module instantiation without HMR support.
 */ // this is read in runtime-utils.ts so it creates a module with direction for hmr
createModuleWithDirectionFlag = true;
const moduleCache = new Map();
const nodeContextPrototype = Context.prototype;
nodeContextPrototype.q = exportUrl;
nodeContextPrototype.c = moduleCache;
nodeContextPrototype.R = resolvePathFromModule;
nodeContextPrototype.C = clearChunkCache;
function instantiateModule(id, sourceType, sourceData) {
    const moduleFactory = moduleFactories.get(id);
    if (typeof moduleFactory !== 'function') {
        // This can happen if modules incorrectly handle HMR disposes/updates,
        // e.g. when they keep a `setTimeout` around which still executes old code
        // and contains e.g. a `require("something")` call.
        throw new Error(factoryNotAvailableMessage(id, sourceType, sourceData));
    }
    const module1 = createModuleWithDirection(id);
    const exports = module1.exports;
    moduleCache.set(id, module1);
    const context = new Context(module1, exports);
    // NOTE(alexkirsz) This can fail when the module encounters a runtime error.
    try {
        moduleFactory(context, module1, exports);
    } catch (error) {
        module1.error = error;
        throw error;
    }
    ;
    module1.loaded = true;
    if (module1.namespaceObject && module1.exports !== module1.namespaceObject) {
        // in case of a circular dependency: cjs1 -> esm2 -> cjs1
        interopEsm(module1.exports, module1.namespaceObject);
    }
    return module1;
}
/**
 * Retrieves a module from the cache, or instantiate it if it is not cached.
 */ // @ts-ignore
function getOrInstantiateModuleFromParent(id, sourceModule) {
    return getCachedModule(moduleCache, id) ?? instantiateModule(id, SourceType.Parent, sourceModule.id);
}
/**
 * Instantiates a runtime module.
 */ function instantiateRuntimeModule(chunkPath, moduleId) {
    return instantiateModule(moduleId, SourceType.Runtime, chunkPath);
}
/**
 * Retrieves a module from the cache, or instantiate it as a runtime module if it is not cached.
 */ // @ts-ignore TypeScript doesn't separate this module space from the browser runtime
function getOrInstantiateRuntimeModule(chunkPath, moduleId) {
    return getCachedModule(moduleCache, moduleId) ?? instantiateRuntimeModule(chunkPath, moduleId);
}
module.exports = (sourcePath)=>({
        m: (id)=>getOrInstantiateRuntimeModule(sourcePath, id),
        c: (chunkData)=>loadRuntimeChunk(sourcePath, chunkData)
    });


//# sourceMappingURL=%5Bturbopack%5D_runtime.js.map

  function requireChunk(chunkPath) {
    switch(chunkPath) {
      case "server/chunks/ssr/Context_tsx_12sowu-d_sm71._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/Context_tsx_12sowu-d_sm71._.js");
      case "server/chunks/ssr/[root-of-the-server]__05x87e8voaoov._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__05x87e8voaoov._.js");
      case "server/chunks/ssr/[root-of-the-server]__1-_0qbj8hahzo._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1-_0qbj8hahzo._.js");
      case "server/chunks/ssr/[root-of-the-server]__16f1n-44h_53_._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__16f1n-44h_53_._.js");
      case "server/chunks/ssr/[root-of-the-server]__1i9r59yk4i69p._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1i9r59yk4i69p._.js");
      case "server/chunks/ssr/[root-of-the-server]__1rj59cb81mge9._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1rj59cb81mge9._.js");
      case "server/chunks/ssr/[turbopack]_runtime.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[turbopack]_runtime.js");
      case "server/chunks/ssr/_16t9wwmih8k5j._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_16t9wwmih8k5j._.js");
      case "server/chunks/ssr/_1gi21kz08mqga._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_1gi21kz08mqga._.js");
      case "server/chunks/ssr/_next-internal_server_app__not-found_page_actions_mjs_1ghl5fbynabiq._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app__not-found_page_actions_mjs_1ghl5fbynabiq._.js");
      case "server/chunks/ssr/node_modules_0d3vcx1vzkjq7._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_0d3vcx1vzkjq7._.js");
      case "server/chunks/ssr/node_modules_1wz2zzta1r6v4._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_1wz2zzta1r6v4._.js");
      case "server/chunks/ssr/node_modules_lucide-react_dist_esm_Icon_mjs_0lly-em28afbk._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_lucide-react_dist_esm_Icon_mjs_0lly-em28afbk._.js");
      case "server/chunks/ssr/node_modules_next_0vxv68c0rejby._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_0vxv68c0rejby._.js");
      case "server/chunks/ssr/node_modules_next_dist_1dylt_x2lwntt._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_1dylt_x2lwntt._.js");
      case "server/chunks/ssr/node_modules_next_dist_1l7rxot1t4ebp._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_1l7rxot1t4ebp._.js");
      case "server/chunks/ssr/node_modules_next_dist_1r80zovb9-bam._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_1r80zovb9-bam._.js");
      case "server/chunks/ssr/node_modules_next_dist_1tvl46c87-b1a._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_1tvl46c87-b1a._.js");
      case "server/chunks/ssr/node_modules_next_dist_client_components_0bew68i643j53._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_client_components_0bew68i643j53._.js");
      case "server/chunks/ssr/node_modules_next_dist_client_components_1vdct3pkbqi_w._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_client_components_1vdct3pkbqi_w._.js");
      case "server/chunks/ssr/node_modules_next_dist_client_components_builtin_forbidden_0symwr9mbf-fh.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_client_components_builtin_forbidden_0symwr9mbf-fh.js");
      case "server/chunks/ssr/node_modules_next_dist_client_components_builtin_not-found_1vvgosrc2w28f.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_client_components_builtin_not-found_1vvgosrc2w28f.js");
      case "server/chunks/ssr/node_modules_next_dist_client_components_builtin_unauthorized_0l_sp0xky89qu.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_client_components_builtin_unauthorized_0l_sp0xky89qu.js");
      case "server/chunks/ssr/node_modules_next_dist_compiled_@edge-runtime_cookies_index_1kiz_an963mbg.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_compiled_@edge-runtime_cookies_index_1kiz_an963mbg.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_18uzvmzy5tpu_.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_18uzvmzy5tpu_.js");
      case "server/chunks/ssr/src_components_layout_1xcyhr04u9hu-._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_layout_1xcyhr04u9hu-._.js");
      case "server/chunks/ssr/src_components_ui_status-toast_tsx_1v751ny730c9w._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_ui_status-toast_tsx_1v751ny730c9w._.js");
      case "server/chunks/ssr/1jng_app_(dashboard)_dashboard_aspirant_analysis_cpqa_page_actions_mjs_0iowyocniutxx._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1jng_app_(dashboard)_dashboard_aspirant_analysis_cpqa_page_actions_mjs_0iowyocniutxx._.js");
      case "server/chunks/ssr/[root-of-the-server]__1odfjzzs4cnlg._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1odfjzzs4cnlg._.js");
      case "server/chunks/ssr/_0ss3lw7zll7me._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_0ss3lw7zll7me._.js");
      case "server/chunks/ssr/_0xnwevq_sfy10._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_0xnwevq_sfy10._.js");
      case "server/chunks/ssr/node_modules_0qnxgxdg0wric._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_0qnxgxdg0wric._.js");
      case "server/chunks/ssr/node_modules_next_dist_client_components_builtin_global-error_0q-w892nagajq.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_client_components_builtin_global-error_0q-w892nagajq.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0h7lg1u4fw98_.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0h7lg1u4fw98_.js");
      case "server/chunks/ssr/node_modules_recharts_es6_cartesian_Line_18-2e_hzsn9yw.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_recharts_es6_cartesian_Line_18-2e_hzsn9yw.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_analysis_cpqa_page_tsx_0yi2ewetsbxq4._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_analysis_cpqa_page_tsx_0yi2ewetsbxq4._.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_layout_tsx_0rq0j8digc-e-._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_layout_tsx_0rq0j8digc-e-._.js");
      case "server/chunks/ssr/src_components_dashboard_require-auth_tsx_1h3ati3q1r61m._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_dashboard_require-auth_tsx_1h3ati3q1r61m._.js");
      case "server/chunks/ssr/src_lib_dashboard-nav_ts_0hnayubyjhw3n._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_lib_dashboard-nav_ts_0hnayubyjhw3n._.js");
      case "server/chunks/ssr/1jng_app_(dashboard)_dashboard_aspirant_analysis_page_actions_mjs_199og674q8hln._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1jng_app_(dashboard)_dashboard_aspirant_analysis_page_actions_mjs_199og674q8hln._.js");
      case "server/chunks/ssr/[root-of-the-server]__1knzz6jcwe57i._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1knzz6jcwe57i._.js");
      case "server/chunks/ssr/_0fc0k-4r2lmjv._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_0fc0k-4r2lmjv._.js");
      case "server/chunks/ssr/node_modules_09m5r5x7omq3j._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_09m5r5x7omq3j._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_02eq9p_1r0c4t.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_02eq9p_1r0c4t.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_analysis_page_tsx_0-_j8hmru2n-i._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_analysis_page_tsx_0-_j8hmru2n-i._.js");
      case "server/chunks/ssr/1jng_app_(dashboard)_dashboard_aspirant_analysis_uaae_page_actions_mjs_1_7sdsa2uqm5v._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1jng_app_(dashboard)_dashboard_aspirant_analysis_uaae_page_actions_mjs_1_7sdsa2uqm5v._.js");
      case "server/chunks/ssr/[root-of-the-server]__1ir-bm74hvlpw._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1ir-bm74hvlpw._.js");
      case "server/chunks/ssr/_0cg80npv90_04._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_0cg80npv90_04._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1qrfz3put-28o.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1qrfz3put-28o.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_analysis_uaae_page_tsx_1i8q5kt80qjdj._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_analysis_uaae_page_tsx_1i8q5kt80qjdj._.js");
      case "server/chunks/ssr/191x_dashboard_aspirant_analysis_uaae_results_page_actions_mjs_1kv11kfjvo959._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/191x_dashboard_aspirant_analysis_uaae_results_page_actions_mjs_1kv11kfjvo959._.js");
      case "server/chunks/ssr/1fos_app_(dashboard)_dashboard_aspirant_analysis_uaae_results_page_tsx_0lvg6nzn1c8wd._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1fos_app_(dashboard)_dashboard_aspirant_analysis_uaae_results_page_tsx_0lvg6nzn1c8wd._.js");
      case "server/chunks/ssr/[root-of-the-server]__1y5ad8vq7cwvs._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1y5ad8vq7cwvs._.js");
      case "server/chunks/ssr/_20jhq5gzj11bm._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_20jhq5gzj11bm._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0qhko32oe7t-a.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0qhko32oe7t-a.js");
      case "server/chunks/ssr/191x_dashboard_aspirant_guidance_materials_[slug]_page_actions_mjs_1cvofi5vlx071._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/191x_dashboard_aspirant_guidance_materials_[slug]_page_actions_mjs_1cvofi5vlx071._.js");
      case "server/chunks/ssr/[root-of-the-server]__03_muuefuhuk1._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__03_muuefuhuk1._.js");
      case "server/chunks/ssr/_0lwcjg038jdy1._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_0lwcjg038jdy1._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0njqvr8gxbod3.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0njqvr8gxbod3.js");
      case "server/chunks/ssr/1jng_app_(dashboard)_dashboard_aspirant_guidance_page_actions_mjs_1dvowpw_ilzur._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1jng_app_(dashboard)_dashboard_aspirant_guidance_page_actions_mjs_1dvowpw_ilzur._.js");
      case "server/chunks/ssr/[root-of-the-server]__0oetafe-_facw._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0oetafe-_facw._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1fkpy45elj0ho.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1fkpy45elj0ho.js");
      case "server/chunks/ssr/1oeh_server_app_(dashboard)_dashboard_aspirant_page_actions_mjs_008-_nx_qh-fa._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1oeh_server_app_(dashboard)_dashboard_aspirant_page_actions_mjs_008-_nx_qh-fa._.js");
      case "server/chunks/ssr/[root-of-the-server]__1w_3chv9et6hw._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1w_3chv9et6hw._.js");
      case "server/chunks/ssr/_0yat4qj80y3ei._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_0yat4qj80y3ei._.js");
      case "server/chunks/ssr/_1nojrzjjm2-y_._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_1nojrzjjm2-y_._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1cb_fs0q2hkwr.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1cb_fs0q2hkwr.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_page_tsx_1qaxlxp1g61hf._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_page_tsx_1qaxlxp1g61hf._.js");
      case "server/chunks/ssr/1jng_app_(dashboard)_dashboard_aspirant_profile_page_actions_mjs_1r80g4noae_ug._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1jng_app_(dashboard)_dashboard_aspirant_profile_page_actions_mjs_1r80g4noae_ug._.js");
      case "server/chunks/ssr/[root-of-the-server]__07w-b4wjrkb14._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__07w-b4wjrkb14._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1tlpo1cfoqlcg.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1tlpo1cfoqlcg.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_profile_page_tsx_0saeg3sx64tcl._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_profile_page_tsx_0saeg3sx64tcl._.js");
      case "server/chunks/ssr/191x_dashboard_aspirant_study_materials_[slug]_page_actions_mjs_15-4d8c375ca9._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/191x_dashboard_aspirant_study_materials_[slug]_page_actions_mjs_15-4d8c375ca9._.js");
      case "server/chunks/ssr/[root-of-the-server]__0aogg5l17sojz._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0aogg5l17sojz._.js");
      case "server/chunks/ssr/_0ndl817pwp72v._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_0ndl817pwp72v._.js");
      case "server/chunks/ssr/_0nmka-45yg2pr._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_0nmka-45yg2pr._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_033a97y88fhyl.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_033a97y88fhyl.js");
      case "server/chunks/ssr/1daa_framer-motion_dist_es_components_AnimatePresence_index_mjs_0nqkepol3prsn._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1daa_framer-motion_dist_es_components_AnimatePresence_index_mjs_0nqkepol3prsn._.js");
      case "server/chunks/ssr/1oeh_server_app_(dashboard)_dashboard_aspirant_study_page_actions_mjs_0szmtxll90tax._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1oeh_server_app_(dashboard)_dashboard_aspirant_study_page_actions_mjs_0szmtxll90tax._.js");
      case "server/chunks/ssr/[root-of-the-server]__0xg2g4ahcs14k._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0xg2g4ahcs14k._.js");
      case "server/chunks/ssr/_03dx7pjx1n_mu._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_03dx7pjx1n_mu._.js");
      case "server/chunks/ssr/_11-hc172vl7o6._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_11-hc172vl7o6._.js");
      case "server/chunks/ssr/node_modules_lucide-react_dist_esm_icons_book-open-check_mjs_1wch1rb--u-xa._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_lucide-react_dist_esm_icons_book-open-check_mjs_1wch1rb--u-xa._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_167c884rfz4xs.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_167c884rfz4xs.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_study_page_tsx_0f4g2qolrsslv._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_aspirant_study_page_tsx_0f4g2qolrsslv._.js");
      case "server/chunks/ssr/[root-of-the-server]__0a4n6t-ta7k0n._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0a4n6t-ta7k0n._.js");
      case "server/chunks/ssr/_next-internal_server_app_(dashboard)_dashboard_page_actions_mjs_0yvl1k13v6mm-._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_(dashboard)_dashboard_page_actions_mjs_0yvl1k13v6mm-._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1dw4s4vf8d2um.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1dw4s4vf8d2um.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_page_tsx_1dh0pa8o6e2a7._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_page_tsx_1dh0pa8o6e2a7._.js");
      case "server/chunks/ssr/1jng_app_(dashboard)_dashboard_undergraduate_analysis_page_actions_mjs_20ncfawha-czm._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1jng_app_(dashboard)_dashboard_undergraduate_analysis_page_actions_mjs_20ncfawha-czm._.js");
      case "server/chunks/ssr/[root-of-the-server]__19o-5qqquub0x._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__19o-5qqquub0x._.js");
      case "server/chunks/ssr/_0k_msc19_e6rv._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_0k_msc19_e6rv._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1qrmgdbkfrpz2.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1qrmgdbkfrpz2.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_undergraduate_analysis_page_tsx_0y7b9hdbydhb3._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_undergraduate_analysis_page_tsx_0y7b9hdbydhb3._.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_undergraduate_layout_tsx_0zbmhnk7ncasq._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_undergraduate_layout_tsx_0zbmhnk7ncasq._.js");
      case "server/chunks/ssr/191x_dashboard_undergraduate_analysis_[sessionId]_page_actions_mjs_0i2ohrjeeu525._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/191x_dashboard_undergraduate_analysis_[sessionId]_page_actions_mjs_0i2ohrjeeu525._.js");
      case "server/chunks/ssr/1mg2_(dashboard)_dashboard_undergraduate_analysis_[sessionId]_page_tsx_18sga3b_1racm._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1mg2_(dashboard)_dashboard_undergraduate_analysis_[sessionId]_page_tsx_18sga3b_1racm._.js");
      case "server/chunks/ssr/[root-of-the-server]__02gv3_2cs51e-._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__02gv3_2cs51e-._.js");
      case "server/chunks/ssr/_0n6k99o9d8zzq._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_0n6k99o9d8zzq._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1rpafqbpy-p8h.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1rpafqbpy-p8h.js");
      case "server/chunks/ssr/1jng_app_(dashboard)_dashboard_undergraduate_gst_page_actions_mjs_1_5-rl_fqvm0j._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1jng_app_(dashboard)_dashboard_undergraduate_gst_page_actions_mjs_1_5-rl_fqvm0j._.js");
      case "server/chunks/ssr/[root-of-the-server]__1-3f78amse35m._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1-3f78amse35m._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0o8mphtiqiqo4.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0o8mphtiqiqo4.js");
      case "server/chunks/ssr/1oeh_server_app_(dashboard)_dashboard_undergraduate_page_actions_mjs_1acopo-zab06d._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1oeh_server_app_(dashboard)_dashboard_undergraduate_page_actions_mjs_1acopo-zab06d._.js");
      case "server/chunks/ssr/[root-of-the-server]__1d1aaq8_xi-m1._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1d1aaq8_xi-m1._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1ypvslari-sqt.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1ypvslari-sqt.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_undergraduate_page_tsx_1sitzpz8oq_4k._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_undergraduate_page_tsx_1sitzpz8oq_4k._.js");
      case "server/chunks/ssr/1jng_app_(dashboard)_dashboard_undergraduate_profile_page_actions_mjs_152cxnrtdztfc._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1jng_app_(dashboard)_dashboard_undergraduate_profile_page_actions_mjs_152cxnrtdztfc._.js");
      case "server/chunks/ssr/[root-of-the-server]__1kafqui7t2pp0._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1kafqui7t2pp0._.js");
      case "server/chunks/ssr/node_modules_lucide-react_dist_esm_icons_0-47ogupo_ydw._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_lucide-react_dist_esm_icons_0-47ogupo_ydw._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0whnk2x6z67jr.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0whnk2x6z67jr.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_undergraduate_profile_page_tsx_1rxnsu7qekj_w._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_undergraduate_profile_page_tsx_1rxnsu7qekj_w._.js");
      case "server/chunks/ssr/0ivl_(dashboard)_dashboard_undergraduate_study_cbt_page_actions_mjs_0cezpkz312818._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/0ivl_(dashboard)_dashboard_undergraduate_study_cbt_page_actions_mjs_0cezpkz312818._.js");
      case "server/chunks/ssr/[root-of-the-server]__0p83ef3ox-oz7._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0p83ef3ox-oz7._.js");
      case "server/chunks/ssr/_06l9krg9rp24n._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_06l9krg9rp24n._.js");
      case "server/chunks/ssr/node_modules_lucide-react_dist_esm_icons_search_mjs_047mxu6_po4kl._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_lucide-react_dist_esm_icons_search_mjs_047mxu6_po4kl._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1xw1gsvrykztv.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1xw1gsvrykztv.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_undergraduate_study_cbt_page_tsx_1ham92zn-knsh._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_undergraduate_study_cbt_page_tsx_1ham92zn-knsh._.js");
      case "server/chunks/ssr/1roc_dashboard_undergraduate_study_cbt_[courseId]_study_page_tsx_0rkgj2hyann7i._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1roc_dashboard_undergraduate_study_cbt_[courseId]_study_page_tsx_0rkgj2hyann7i._.js");
      case "server/chunks/ssr/1zrd_undergraduate_study_cbt_[courseId]_study_page_actions_mjs_1b6lyshgo2__c._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1zrd_undergraduate_study_cbt_[courseId]_study_page_actions_mjs_1b6lyshgo2__c._.js");
      case "server/chunks/ssr/[root-of-the-server]__0adv5r66miqgw._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0adv5r66miqgw._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0-83rjy2zgmh8.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0-83rjy2zgmh8.js");
      case "server/chunks/ssr/191x_dashboard_undergraduate_study_materials_page_actions_mjs_1wh-4ji1m9n3l._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/191x_dashboard_undergraduate_study_materials_page_actions_mjs_1wh-4ji1m9n3l._.js");
      case "server/chunks/ssr/1fos_app_(dashboard)_dashboard_undergraduate_study_materials_page_tsx_1181asb633nxl._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1fos_app_(dashboard)_dashboard_undergraduate_study_materials_page_tsx_1181asb633nxl._.js");
      case "server/chunks/ssr/[root-of-the-server]__1sg3aj2bsyxl1._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1sg3aj2bsyxl1._.js");
      case "server/chunks/ssr/node_modules_lucide-react_dist_esm_icons_1fxvc_upob8fk._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_lucide-react_dist_esm_icons_1fxvc_upob8fk._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0tahm59ymydev.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0tahm59ymydev.js");
      case "server/chunks/ssr/1jng_app_(dashboard)_dashboard_undergraduate_study_page_actions_mjs_1tfsjszl1dxqr._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1jng_app_(dashboard)_dashboard_undergraduate_study_page_actions_mjs_1tfsjszl1dxqr._.js");
      case "server/chunks/ssr/[root-of-the-server]__161xi1m40iso1._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__161xi1m40iso1._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_08hw33zkh33-2.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_08hw33zkh33-2.js");
      case "server/chunks/ssr/src_app_(dashboard)_dashboard_undergraduate_study_page_tsx_1m4h911wyq_zq._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(dashboard)_dashboard_undergraduate_study_page_tsx_1m4h911wyq_zq._.js");
      case "server/chunks/ssr/[root-of-the-server]__0plecs45smw8e._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0plecs45smw8e._.js");
      case "server/chunks/ssr/_1vf95utg7cc7f._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_1vf95utg7cc7f._.js");
      case "server/chunks/ssr/_next-internal_server_app_(unauntheticated)_about_page_actions_mjs_0nugnheel6-0z._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_(unauntheticated)_about_page_actions_mjs_0nugnheel6-0z._.js");
      case "server/chunks/ssr/node_modules_lucide-react_dist_esm_icons_chevron-right_mjs_0e004xlbt9ukn._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_lucide-react_dist_esm_icons_chevron-right_mjs_0e004xlbt9ukn._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_032figlvnksh8.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_032figlvnksh8.js");
      case "server/chunks/ssr/src_1fgj626diykdq._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_1fgj626diykdq._.js");
      case "server/chunks/ssr/src_components_about_0c0e2nf-v-k03._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_about_0c0e2nf-v-k03._.js");
      case "server/chunks/ssr/src_lib_mock-data_ts_1jmkysik_601q._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_lib_mock-data_ts_1jmkysik_601q._.js");
      case "server/chunks/ssr/[root-of-the-server]__125ngq_i9x67r._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__125ngq_i9x67r._.js");
      case "server/chunks/ssr/_next-internal_server_app_(unauntheticated)_jamb_page_actions_mjs_0z-zn1ko28llz._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_(unauntheticated)_jamb_page_actions_mjs_0z-zn1ko28llz._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1d6rbmk5u4j3m.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1d6rbmk5u4j3m.js");
      case "server/chunks/ssr/src_app_(unauntheticated)_jamb_page_tsx_1s6q39885imnu._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_(unauntheticated)_jamb_page_tsx_1s6q39885imnu._.js");
      case "server/chunks/ssr/src_lib_api_ts_18bv69ghd6n_s._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_lib_api_ts_18bv69ghd6n_s._.js");
      case "server/chunks/ssr/1oeh_server_app_(unauntheticated)_jamb_[slug]_page_actions_mjs_06-3i9x8qpzl5._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/1oeh_server_app_(unauntheticated)_jamb_[slug]_page_actions_mjs_06-3i9x8qpzl5._.js");
      case "server/chunks/ssr/[root-of-the-server]__08b32stme-gfv._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__08b32stme-gfv._.js");
      case "server/chunks/ssr/_1hdlxh0y783lv._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_1hdlxh0y783lv._.js");
      case "server/chunks/ssr/node_modules_0kzwpq3siqgb9._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_0kzwpq3siqgb9._.js");
      case "server/chunks/ssr/node_modules_1ttujg1_a2vag._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_1ttujg1_a2vag._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1x440vbz_px0_.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1x440vbz_px0_.js");
      case "server/chunks/ssr/src_components_announcement_AnnouncementArticle_tsx_1ejt8hsz_0d7v._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_announcement_AnnouncementArticle_tsx_1ejt8hsz_0d7v._.js");
      case "server/chunks/ssr/[root-of-the-server]__018zgte2y_8gc._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__018zgte2y_8gc._.js");
      case "server/chunks/ssr/_next-internal_server_app_accommodation_page_actions_mjs_0t60-r3uv1zip._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_accommodation_page_actions_mjs_0t60-r3uv1zip._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_15iejgcmagbul.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_15iejgcmagbul.js");
      case "server/chunks/ssr/src_app_accommodation_page_tsx_1be5bmw_huh_z._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_accommodation_page_tsx_1be5bmw_huh_z._.js");
      case "server/chunks/ssr/[root-of-the-server]__1m665wiedbxg6._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1m665wiedbxg6._.js");
      case "server/chunks/ssr/_next-internal_server_app_accommodation_[slug]_page_actions_mjs_0h1wberrx7xuc._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_accommodation_[slug]_page_actions_mjs_0h1wberrx7xuc._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0z_wk6xgvj5cs.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0z_wk6xgvj5cs.js");
      case "server/chunks/ssr/[root-of-the-server]__00y-r-4bht6rh._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__00y-r-4bht6rh._.js");
      case "server/chunks/ssr/_next-internal_server_app_account-deleted_page_actions_mjs_19ia-hk-gaxg1._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_account-deleted_page_actions_mjs_19ia-hk-gaxg1._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0e6ekcll-xky3.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0e6ekcll-xky3.js");
      case "server/chunks/[externals]__0wc79dh2y394d._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/[externals]__0wc79dh2y394d._.js");
      case "server/chunks/[root-of-the-server]__189cpoqm8jved._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__189cpoqm8jved._.js");
      case "server/chunks/[turbopack]_runtime.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/[turbopack]_runtime.js");
      case "server/chunks/_0uv22i7kn4thp._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_0uv22i7kn4thp._.js");
      case "server/chunks/_next-internal_server_app_api_account_delete_route_actions_mjs_1__na1lim6_8_._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_account_delete_route_actions_mjs_1__na1lim6_8_._.js");
      case "server/chunks/node_modules_0s-2499n89aon._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/node_modules_0s-2499n89aon._.js");
      case "server/chunks/[root-of-the-server]__0c5kfql7eikif._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/[root-of-the-server]__0c5kfql7eikif._.js");
      case "server/chunks/_04ghbjmdp-1so._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_04ghbjmdp-1so._.js");
      case "server/chunks/_next-internal_server_app_api_forgot-password_route_actions_mjs_0l03uziztgoip._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_api_forgot-password_route_actions_mjs_0l03uziztgoip._.js");
      case "server/chunks/1oeh_server_app_api_student_cbt_courses_route_actions_mjs_0_1wqfkfp0ovc._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/1oeh_server_app_api_student_cbt_courses_route_actions_mjs_0_1wqfkfp0ovc._.js");
      case "server/chunks/_1e6_jmcf9mfnv._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_1e6_jmcf9mfnv._.js");
      case "server/chunks/0ivl_api_student_cbt_courses_[courseId]_verify-token_route_actions_mjs_08bo3w2qx4h0o._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/0ivl_api_student_cbt_courses_[courseId]_verify-token_route_actions_mjs_08bo3w2qx4h0o._.js");
      case "server/chunks/_0vff21ltap7rl._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_0vff21ltap7rl._.js");
      case "server/chunks/1oeh_server_app_api_student_cbt_payment_route_actions_mjs_18o35h89g08na._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/1oeh_server_app_api_student_cbt_payment_route_actions_mjs_18o35h89g08na._.js");
      case "server/chunks/_1c6nmj3cff13s._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_1c6nmj3cff13s._.js");
      case "server/chunks/1oeh_server_app_api_student_cbt_preview_route_actions_mjs_18hvllcvu8wb2._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/1oeh_server_app_api_student_cbt_preview_route_actions_mjs_18hvllcvu8wb2._.js");
      case "server/chunks/_1ae7kta0idjdj._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_1ae7kta0idjdj._.js");
      case "server/chunks/1oeh_server_app_api_student_cbt_session_route_actions_mjs_1dbwpjgouggp8._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/1oeh_server_app_api_student_cbt_session_route_actions_mjs_1dbwpjgouggp8._.js");
      case "server/chunks/_0-r3vtdx3la4b._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_0-r3vtdx3la4b._.js");
      case "server/chunks/1oeh_server_app_api_student_multiplayer_accept_route_actions_mjs_0a97lplq12snz._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/1oeh_server_app_api_student_multiplayer_accept_route_actions_mjs_0a97lplq12snz._.js");
      case "server/chunks/_1-nadrwbtunru._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_1-nadrwbtunru._.js");
      case "server/chunks/1oeh_server_app_api_undergraduate_analysis_route_actions_mjs_0v6ny9bfq9k8p._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/1oeh_server_app_api_undergraduate_analysis_route_actions_mjs_0v6ny9bfq9k8p._.js");
      case "server/chunks/_06pa1j9esjmj5._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_06pa1j9esjmj5._.js");
      case "server/chunks/1jng_app_api_undergraduate_analysis_[sessionId]_route_actions_mjs_17_j6kmhl4q3q._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/1jng_app_api_undergraduate_analysis_[sessionId]_route_actions_mjs_17_j6kmhl4q3q._.js");
      case "server/chunks/_0llx9er26fj3m._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_0llx9er26fj3m._.js");
      case "server/chunks/_0hrq3rk816rgn._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_0hrq3rk816rgn._.js");
      case "server/chunks/_next-internal_server_app_auth_callback_route_actions_mjs_1o2em0nnz471p._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_auth_callback_route_actions_mjs_1o2em0nnz471p._.js");
      case "server/chunks/_0ppjejtsxi2z3._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_0ppjejtsxi2z3._.js");
      case "server/chunks/_next-internal_server_app_auth_confirm_route_actions_mjs_0gv5n2mqnkn_g._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_auth_confirm_route_actions_mjs_0gv5n2mqnkn_g._.js");
      case "server/chunks/ssr/[root-of-the-server]__18ewrdsplniju._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__18ewrdsplniju._.js");
      case "server/chunks/ssr/_next-internal_server_app_blog_page_actions_mjs_03vw8ygwv8f2c._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_blog_page_actions_mjs_03vw8ygwv8f2c._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1e6z_5ggt6rtz.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1e6z_5ggt6rtz.js");
      case "server/chunks/ssr/src_0bg2kya9e2e0w._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_0bg2kya9e2e0w._.js");
      case "server/chunks/ssr/[root-of-the-server]__0hmgsoyw7z9os._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0hmgsoyw7z9os._.js");
      case "server/chunks/ssr/_0egfjuukten_x._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_0egfjuukten_x._.js");
      case "server/chunks/ssr/_next-internal_server_app_blog_[slug]_page_actions_mjs_0ko95d8zr08bb._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_blog_[slug]_page_actions_mjs_0ko95d8zr08bb._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1jvz-31f8786k.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1jvz-31f8786k.js");
      case "server/chunks/ssr/_next-internal_server_app_cookie-policy_page_actions_mjs_1jb1nmh3y_yj-._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_cookie-policy_page_actions_mjs_1jb1nmh3y_yj-._.js");
      case "server/chunks/ssr/node_modules_lucide-react_dist_esm_1pwymb23s2bh9._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_lucide-react_dist_esm_1pwymb23s2bh9._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0sj-qvyv1lak2.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0sj-qvyv1lak2.js");
      case "server/chunks/ssr/src_app_cookie-policy_page_tsx_1cwse43o1vgm_._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_cookie-policy_page_tsx_1cwse43o1vgm_._.js");
      case "server/chunks/_0uxp3uhmyw1h3._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_0uxp3uhmyw1h3._.js");
      case "server/chunks/_next-internal_server_app_favicon_ico_route_actions_mjs_1he-h2a9u3d1f._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/_next-internal_server_app_favicon_ico_route_actions_mjs_1he-h2a9u3d1f._.js");
      case "server/chunks/ssr/[root-of-the-server]__0-tp50y3cniy7._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0-tp50y3cniy7._.js");
      case "server/chunks/ssr/_next-internal_server_app_forgot-password_page_actions_mjs_1r4gj5o0lfa35._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_forgot-password_page_actions_mjs_1r4gj5o0lfa35._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1do0-8f-ofdf1.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1do0-8f-ofdf1.js");
      case "server/chunks/ssr/src_app_forgot-password_page_tsx_0dn_4c_xhbh2g._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_forgot-password_page_tsx_0dn_4c_xhbh2g._.js");
      case "server/chunks/ssr/[root-of-the-server]__15fb41ngb-50j._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__15fb41ngb-50j._.js");
      case "server/chunks/ssr/[root-of-the-server]__1otfzy0mzg13n._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1otfzy0mzg13n._.js");
      case "server/chunks/ssr/_next-internal_server_app_guardian-consent_page_actions_mjs_1ci777txqemiq._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_guardian-consent_page_actions_mjs_1ci777txqemiq._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_16f8wco2k-xnz.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_16f8wco2k-xnz.js");
      case "server/chunks/ssr/src_app_guardian-consent_page_tsx_1hzxxx8_ihvii._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_guardian-consent_page_tsx_1hzxxx8_ihvii._.js");
      case "server/chunks/ssr/[root-of-the-server]__0w2fv5re8ywz3._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0w2fv5re8ywz3._.js");
      case "server/chunks/ssr/_next-internal_server_app_mentorship_page_actions_mjs_02nzaf0llr1rw._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_mentorship_page_actions_mjs_02nzaf0llr1rw._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_030lnbyikjur4.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_030lnbyikjur4.js");
      case "server/chunks/ssr/src_app_mentorship_page_tsx_0u08f-yt2ri0a._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_mentorship_page_tsx_0u08f-yt2ri0a._.js");
      case "server/chunks/ssr/[root-of-the-server]__0rd_1lfjf9_t-._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0rd_1lfjf9_t-._.js");
      case "server/chunks/ssr/_next-internal_server_app_mentorship_[slug]_page_actions_mjs_0fae_fmnyipgg._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_mentorship_[slug]_page_actions_mjs_0fae_fmnyipgg._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0_hwi8ablzaku.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0_hwi8ablzaku.js");
      case "server/chunks/ssr/[root-of-the-server]__0dh-7t-na5hut._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0dh-7t-na5hut._.js");
      case "server/chunks/ssr/_1xyi8n76821ia._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_1xyi8n76821ia._.js");
      case "server/chunks/ssr/_next-internal_server_app_page_actions_mjs_1r5n306aq-fj2._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_page_actions_mjs_1r5n306aq-fj2._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0dq5iwc4xesq1.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0dq5iwc4xesq1.js");
      case "server/chunks/ssr/src_app_page_tsx_1chiuahujsxm1._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_page_tsx_1chiuahujsxm1._.js");
      case "server/chunks/ssr/[root-of-the-server]__08ae0e03l3vab._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__08ae0e03l3vab._.js");
      case "server/chunks/ssr/_next-internal_server_app_pricing_page_actions_mjs_1db0skg2m_ita._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_pricing_page_actions_mjs_1db0skg2m_ita._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0nrz86b29t8bt.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0nrz86b29t8bt.js");
      case "server/chunks/ssr/src_app_pricing_page_tsx_0fx-24995larp._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_pricing_page_tsx_0fx-24995larp._.js");
      case "server/chunks/ssr/[root-of-the-server]__07hudq6--0ck3._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__07hudq6--0ck3._.js");
      case "server/chunks/ssr/_next-internal_server_app_privacy-policy_page_actions_mjs_1r1_hb8lylzkh._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_privacy-policy_page_actions_mjs_1r1_hb8lylzkh._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0svd-u-8lj4uf.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_0svd-u-8lj4uf.js");
      case "server/chunks/ssr/src_app_privacy-policy_page_tsx_111tm4986-vo-._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_privacy-policy_page_tsx_111tm4986-vo-._.js");
      case "server/chunks/ssr/[root-of-the-server]__114ep5f9wn_8r._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__114ep5f9wn_8r._.js");
      case "server/chunks/ssr/_next-internal_server_app_services_page_actions_mjs_0zk46w3ym7609._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_services_page_actions_mjs_0zk46w3ym7609._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_01e3mck4rdh-b.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_01e3mck4rdh-b.js");
      case "server/chunks/ssr/src_app_services_page_tsx_0wu79t6ui-9ta._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_services_page_tsx_0wu79t6ui-9ta._.js");
      case "server/chunks/ssr/[root-of-the-server]__1x1ob3-no_tlo._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1x1ob3-no_tlo._.js");
      case "server/chunks/ssr/_next-internal_server_app_signin_page_actions_mjs_0ixbcn7mptflg._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_signin_page_actions_mjs_0ixbcn7mptflg._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1_falwzl08i0u.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1_falwzl08i0u.js");
      case "server/chunks/ssr/src_components_forms_auth-layout_tsx_1brwq4o5m_thl._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_forms_auth-layout_tsx_1brwq4o5m_thl._.js");
      case "server/chunks/ssr/src_components_forms_sign-in-form_tsx_1qethnbs4b084._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_forms_sign-in-form_tsx_1qethnbs4b084._.js");
      case "server/chunks/ssr/src_components_forms_text-field_tsx_03vn56xlz1wzn._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_forms_text-field_tsx_03vn56xlz1wzn._.js");
      case "server/chunks/ssr/[root-of-the-server]__0bdeos_aw8_xz._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0bdeos_aw8_xz._.js");
      case "server/chunks/ssr/_0__gw7fchq5yf._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_0__gw7fchq5yf._.js");
      case "server/chunks/ssr/_next-internal_server_app_signup_page_actions_mjs_16g_ke81btvjw._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_signup_page_actions_mjs_16g_ke81btvjw._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_09aw95exft9oz.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_09aw95exft9oz.js");
      case "server/chunks/ssr/src_components_forms_sign-up-form_tsx_0_pfzz8te2bxt._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_components_forms_sign-up-form_tsx_0_pfzz8te2bxt._.js");
      case "server/chunks/ssr/_next-internal_server_app_terms_page_actions_mjs_1kv_bhlz80f1o._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_terms_page_actions_mjs_1kv_bhlz80f1o._.js");
      case "server/chunks/ssr/node_modules_lucide-react_dist_esm_0mujg87qt32hi._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_lucide-react_dist_esm_0mujg87qt32hi._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1im48w0nquk6p.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1im48w0nquk6p.js");
      case "server/chunks/ssr/src_app_terms_page_tsx_08a9qa7a-sxfn._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_terms_page_tsx_08a9qa7a-sxfn._.js");
      case "server/chunks/ssr/[root-of-the-server]__0nt6n_ivbugzp._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0nt6n_ivbugzp._.js");
      case "server/chunks/ssr/_next-internal_server_app_unilag_page_actions_mjs_0ftqjqjw49zv-._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_unilag_page_actions_mjs_0ftqjqjw49zv-._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1r-s06fcqsw8l.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1r-s06fcqsw8l.js");
      case "server/chunks/ssr/src_app_unilag_page_tsx_1ostv-tz5dim4._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_unilag_page_tsx_1ostv-tz5dim4._.js");
      case "server/chunks/ssr/[root-of-the-server]__0us1fqfnh_0jf._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0us1fqfnh_0jf._.js");
      case "server/chunks/ssr/_next-internal_server_app_unilag_[slug]_page_actions_mjs_0762fh3rz6keo._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_unilag_[slug]_page_actions_mjs_0762fh3rz6keo._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1w6rcuupx1633.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1w6rcuupx1633.js");
      case "server/chunks/ssr/[root-of-the-server]__0zivjydeg1631._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0zivjydeg1631._.js");
      case "server/chunks/ssr/_next-internal_server_app_update-password_page_actions_mjs_1e3ol8khvjmbc._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app_update-password_page_actions_mjs_1e3ol8khvjmbc._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1ez1wg4chz6zb.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_1ez1wg4chz6zb.js");
      case "server/chunks/ssr/src_app_update-password_page_tsx_1mqs01riswpps._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/src_app_update-password_page_tsx_1mqs01riswpps._.js");
      case "server/chunks/ssr/[root-of-the-server]__0954o-19g2le2._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__0954o-19g2le2._.js");
      case "server/chunks/ssr/[root-of-the-server]__16_oo8e9zg_-8._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__16_oo8e9zg_-8._.js");
      case "server/chunks/ssr/[root-of-the-server]__1ycj5t-2qcq3e._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/[root-of-the-server]__1ycj5t-2qcq3e._.js");
      case "server/chunks/ssr/_next-internal_server_app__global-error_page_actions_mjs_1ctekssbjfw_g._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/_next-internal_server_app__global-error_page_actions_mjs_1ctekssbjfw_g._.js");
      case "server/chunks/ssr/node_modules_0gxlxpuufujz9._.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_0gxlxpuufujz9._.js");
      case "server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_06zp_1r4dyujd.js": return require("C:/Users/hp/Documents/sj-consult/SJ_Consulting_Frontend/.open-next/server-functions/default/.next/server/chunks/ssr/node_modules_next_dist_esm_build_templates_app-page_06zp_1r4dyujd.js");
      default:
        throw new Error(`Not found ${chunkPath}`);
    }
  }


  async function loadWasmChunk(chunkPath) {
    switch (chunkPath) {

      default:
        throw new Error(`Unknown wasm chunk: ${chunkPath}`);
    }
  }
