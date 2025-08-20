let hamburger_icon = document.getElementsByClassName("mobile-hamburger")[0];
let toggle_menu = document.getElementsByClassName("toggle-slider")[0];
let timer = document.getElementsByClassName("start-time")[0];
let end_time = document.getElementsByClassName("end-time")[0];
let progressBar = document.getElementsByClassName("music-timeline-bar")[0];
let toggle_flag = false;
let temp = 1;
let songPlayFlag = 0;
let name_part;
let songs_names = [];
let incrementPerSecond = 0;
let intervalId;
let forward_value = -1;
let shuffle_flag = false;
let shuffle_ind = 0;
let repeat_flag = false;
let repeat_ind = 0;

hamburger_icon.addEventListener("click", () => {
  if (!toggle_flag) {
    toggle_menu.style.width = "90%";
    hamburger_icon.children[0].src = "/spotify/cross-icon.svg";
    toggle_menu.style.opacity = 1;
    toggle_flag = true;
  } else {
    toggle_menu.style.width = "0";
    hamburger_icon.children[0].src = "/spotify/hamburger.svg";
    toggle_menu.style.opacity = 0;
    toggle_flag = false;
  }
});

let m2 = 0;
let s2 = 0;
function music_timer(audio) {
  intervalId = setInterval(() => {
    s2 += 1;

    if (s2 > 59) {
      m2 += 1;
      if (m2 > 9) {
        timer.textContent = m2 + ":00";
      } else {
        timer.textContent = "0" + m2 + ":00";
        s2 = 0;
      }
    }

    if (s2 > 9) {
      timer.textContent = "0" + m2 + ":" + s2;
    } else {
      timer.textContent = "0" + m2 + ":0" + s2;
    }

    progressBar.value = (audio.currentTime / audio.duration) * 100;
  }, 1000);
}

async function getsong() {
  const ls = await fetch("songs/");
  const response = await ls.text();
  let div = document.createElement("div");
  div.innerHTML = response;
  let data = div.getElementsByTagName("a");
  let song = [];
  for (let i = 0; i < data.length; i++) {
    let element = data[i];
    if (element.href.endsWith(".mp3")) {
      song.push(element.href);
    }
  }
  return song;
}

async function main() {
  let ul = document
    .getElementsByClassName("song-box")[0]
    .getElementsByTagName("li");
  let img = document.getElementById("play-pause");
  let play_pause_btn = document.getElementsByClassName("music-control")[0];
  let song_title = document.getElementsByClassName("song-name-box")[0];
  let forward = document.getElementsByClassName("forward")[0];
  let backward = document.getElementsByClassName("backward")[0];
  let shuffle = document.getElementsByClassName("shuffle")[0];
  let repeat = document.getElementsByClassName("repeat")[0];

  let songs = await getsong();
  const music = [];
  for (let i = 0; i < songs.length; i++) {
    name_part = songs[i].split("/");
    let txt = name_part[name_part.length - 1];
    songs_names.push(name_part[name_part.length - 1]);
    music.push(txt.replaceAll("%20", "_"));
    let li = document.createElement("li");
    li.textContent = music[i].replaceAll(" ", "_");
    li.className = "song" + i + " songTitle";
    document.getElementById("song-box").appendChild(li);
    document.getElementsByClassName("song-box-2")[0].appendChild(li);
  }

  var cnt = 0;
  var audio = new Audio(name_part[cnt]);

  for (let song of ul) {
    song.addEventListener("click", function () {
      if (songPlayFlag) {
        audio.pause(); // stop current song
        audio.currentTime = 0; // reset position
        clearInterval(intervalId);
        m2 = s2 = 0;
      }

      let sname = song.textContent;
      console.log(sname);
      let ind = music.indexOf(sname);
      cnt = ind;
      audio = new Audio("songs/" + songs_names[ind]);
      audio.play();
      music_timer(audio);
      songPlayFlag = 1;
      song_title.textContent = songs_names[ind];
      img.src = "pause.svg";
      temp = 0;

      audio.addEventListener("loadedmetadata", () => {
        duration = audio.duration;
        minutes = Math.floor(duration / 60);
        seconds = Math.floor(duration % 60);
        console.log(
          `Audio duration: ${audio.duration} seconds ${minutes} minutes ${seconds} seconds`
        );

        if (seconds > 9) {
          document.getElementsByClassName("end-time")[0].textContent =
            "0" + minutes + ":" + seconds;
        } else {
          document.getElementsByClassName("end-time")[0].textContent =
            "0" + minutes + ":" + "0" + seconds;
        }
      });

      //Music Finish listener
      audio.addEventListener("ended", () => {
        console.log("Song Finished");
        clearInterval(intervalId);
        m2 = s2 = 0;

        if (shuffle_flag) {
          let num = Math.floor(Math.random() * songs_names.length);
          shuffle_ind = num;
        }

        if (repeat_flag) {
          audio.loop = true; // set before playback
          audio.play();
          clearInterval(intervalId);
          m2 = s2 = 0;
          music_timer(audio);
          progressBar.value = 0;
        }
      });
    });
  }

  //Play-Pause Mouse Click Handling
  play_pause_btn.addEventListener("click", function () {
    //Pause Section
    if (!temp) {
      audio.pause();
      clearInterval(intervalId);
      img.src = "play.svg";
      temp = 1;
    } else {
      // Play Section
      audio.play();
      music_timer(audio);
      img.src = "pause.svg";
      temp = 0;
    }
  });

  forward.addEventListener("click", function () {
    forward_value++;

    if (forward_value == songs_names.length) {
      forward_value = 0;
    } else if (shuffle_flag) {
      let num = Math.floor(Math.random() * songs_names.length);
      forward_value = num;
    } else if (repeat_flag) {
      forward_value = cnt;
    }

    if (songPlayFlag) {
      audio.pause(); // stop current song
      audio.currentTime = 0; // reset position
      clearInterval(intervalId);
      m2 = s2 = 0;
    }

    audio = new Audio("songs/" + songs_names[forward_value]);
    audio.play();
    music_timer(audio);
    songPlayFlag = 1;
    song_title.textContent = songs_names[forward_value];
    img.src = "pause.svg";
    temp = 0;
    backward_value = forward_value;

    audio.addEventListener("loadedmetadata", () => {
      duration = audio.duration;
      minutes = Math.floor(duration / 60);
      seconds = Math.floor(duration % 60);
      console.log(
        `Audio duration: ${audio.duration} seconds ${minutes} minutes ${seconds} seconds`
      );

      if (seconds > 9) {
        document.getElementsByClassName("end-time")[0].textContent =
          "0" + minutes + ":" + seconds;
      } else {
        document.getElementsByClassName("end-time")[0].textContent =
          "0" + minutes + ":" + "0" + seconds;
      }
    });
  });

  let backward_value = songs_names.length;
  backward.addEventListener("click", function () {
    backward_value--;

    if (backward_value == -1) {
      backward_value = songs_names.length - 1;
    } else if (shuffle_flag) {
      let num = Math.floor(Math.random() * songs_names.length);
      backward_value = num;
    } else if (repeat_flag) {
      backward_value = cnt;
    }

    if (songPlayFlag) {
      audio.pause(); // stop current song
      audio.currentTime = 0; // reset position
      clearInterval(intervalId);
      m2 = s2 = 0;
    }

    audio = new Audio("songs/" + songs_names[backward_value]);
    audio.play();
    music_timer(audio);
    songPlayFlag = 1;
    song_title.textContent = songs_names[backward_value];
    img.src = "pause.svg";
    temp = 0;
    forward_value = backward_value;

    audio.addEventListener("loadedmetadata", () => {
      duration = audio.duration;
      minutes = Math.floor(duration / 60);
      seconds = Math.floor(duration % 60);
      console.log(
        `Audio duration: ${audio.duration} seconds ${minutes} minutes ${seconds} seconds`
      );

      if (seconds > 9) {
        document.getElementsByClassName("end-time")[0].textContent =
          "0" + minutes + ":" + seconds;
      } else {
        document.getElementsByClassName("end-time")[0].textContent =
          "0" + minutes + ":" + "0" + seconds;
      }
    });
  });

  shuffle.addEventListener("click", function () {
    if (!shuffle_flag) {
      shuffle.style.boxShadow = "0 0 20px 5px rgba(20, 213, 68, 0.8)";
      repeat.style.boxShadow = "none";
      shuffle_flag = true;
    } else {
      shuffle.style.boxShadow = "none";
      shuffle_flag = false;
    }

    repeat_flag = false;

    if (songPlayFlag) {
      audio.pause(); // stop current song
      audio.currentTime = 0; // reset position
      clearInterval(intervalId);
      m2 = s2 = 0;
    }

    let num = Math.floor(Math.random() * songs_names.length - 1) + 1;

    audio = new Audio("songs/" + songs_names[num]);
    audio.play();
    music_timer(audio);
    songPlayFlag = 1;
    song_title.textContent = songs_names[num];
    img.src = "pause.svg";
    temp = 0;

    audio.addEventListener("loadedmetadata", () => {
      duration = audio.duration;
      minutes = Math.floor(duration / 60);
      seconds = Math.floor(duration % 60);
      console.log(
        `Audio duration: ${audio.duration} seconds ${minutes} minutes ${seconds} seconds`
      );

      if (seconds > 9) {
        document.getElementsByClassName("end-time")[0].textContent =
          "0" + minutes + ":" + seconds;
      } else {
        document.getElementsByClassName("end-time")[0].textContent =
          "0" + minutes + ":" + "0" + seconds;
      }
    });

    //Music Finish listener
    audio.addEventListener("ended", () => {
      console.log("Song Finished-last");
      clearInterval(intervalId);
      m2 = s2 = 0;

      if (shuffle_flag) {
        let num = Math.floor(Math.random() * songs_names.length);
        shuffle_ind = num;
      }

      if (repeat_flag) {
        audio.loop = true; // set before playback
      }
      audio.play();
      clearInterval(intervalId);
      m2 = s2 = 0;
      music_timer(audio);
      progressBar.value = 0;
    });
  });

  repeat.addEventListener("click", () => {
    if (!repeat_flag ) {
      repeat.style.boxShadow = "0 0 20px 5px rgba(20, 213, 68, 0.8)";
      shuffle.style.boxShadow = "none";
      repeat_flag = true;
    } else {
      repeat.style.boxShadow = "none";
      repeat_flag = false;
    }
    shuffle_flag = false;
    console.log("repeat is on");
  });

  // When user seeks
  audio.addEventListener("timeupdate", () => {
    progressBar.value = (audio.currentTime / audio.duration) * 100;
  });

  // Click-to-seek
  progressBar.addEventListener("click", (e) => {
    const rect = progressBar.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    audio.currentTime = percentage * audio.duration;
    console.log(audio.currentTime);
    minutes = Math.floor(audio.currentTime / 60);
    seconds = Math.floor(audio.currentTime % 60);
    m2 = minutes;
    s2 = seconds;
  });
}

main();
