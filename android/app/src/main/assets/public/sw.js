/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-5a5d9309'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();

  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "1872c500de691dce40960bb85481de07"
  }, {
    "url": "index.html",
    "revision": "716a00829f77e0c27ef398a6efcf044e"
  }, {
    "url": "assets/shield-check-Fo5zuFLV.js",
    "revision": null
  }, {
    "url": "assets/proxy-BMu2zGB_.js",
    "revision": null
  }, {
    "url": "assets/newsService-BwCbkbvb.js",
    "revision": null
  }, {
    "url": "assets/marketService-DTSALZzj.js",
    "revision": null
  }, {
    "url": "assets/loader-circle-B9kyiGku.js",
    "revision": null
  }, {
    "url": "assets/index-DkdTT8Ho.js",
    "revision": null
  }, {
    "url": "assets/index-DVRSb1Mx.css",
    "revision": null
  }, {
    "url": "assets/index-DJURsr2Z.js",
    "revision": null
  }, {
    "url": "assets/index-CWozoJYV.js",
    "revision": null
  }, {
    "url": "assets/clock-Cr3SpnwX.js",
    "revision": null
  }, {
    "url": "assets/StockAnalysis-MmvlHNp2.js",
    "revision": null
  }, {
    "url": "assets/News-C1gylTxP.js",
    "revision": null
  }, {
    "url": "assets/MarketOverview-Cigq6now.js",
    "revision": null
  }, {
    "url": "assets/Login-CBCqiWxZ.js",
    "revision": null
  }, {
    "url": "assets/Dashboard-MK72NfBm.js",
    "revision": null
  }, {
    "url": "manifest.webmanifest",
    "revision": "ddbf2aad8618516ff2a895a3eca3e165"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));

}));
